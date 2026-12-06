export type OhlcvCandle = [number, number, number, number, number, number];

export interface OhlcvRiskMetrics {
  candleCount: number;
  currentPrice: number;
  periodReturnPct: number;
  annualizedVolPct: number;
  atr14Pct: number;
  maxDrawdownPct: number;
  var95DailyPct: number;
  var99DailyPct: number;
  dailyLogReturns: number[];
}

export interface KellySizingParams {
  accountUsd: number;
  winRatePct: number;
  rewardRiskRatio: number;
  stopLossPct: number;
  leverage: number;
  kellyFraction: number;
  poolReserveUsd: number;
  feeBps?: number;
}

export interface KellySizingResult {
  rawKellyPct: number;
  fractionalKellyPct: number;
  riskBudgetUsd: number;
  notionalUsd: number;
  effectiveLeverage: number;
  slippagePct: number;
  roundTripCostPct: number;
  adjustedRewardRisk: number;
  evPerDollarRisked: number;
  adjustedKellyPct: number;
  verdict: 'EDGE_POSITIVE' | 'MARGINAL' | 'NO_EDGE';
}

export interface MonteCarloParams {
  initialEquity: number;
  riskPerTradePct: number;
  winRatePct: number;
  rewardRiskRatio: number;
  tradesCount: number;
  paths?: number;
  ruinDrawdownPct?: number;
  targetMultiple?: number;
  seed?: number;
}

export interface MonteCarloResult {
  p10Curve: number[];
  p50Curve: number[];
  p90Curve: number[];
  ruinProbabilityPct: number;
  targetHitPct: number;
  medianFinalEquity: number;
  p10FinalEquity: number;
  p90FinalEquity: number;
}

export interface ClmmLpParams {
  capitalUsd: number;
  currentPrice: number;
  minPricePct: number;
  maxPricePct: number;
  poolReserveUsd: number;
  poolVolume24hUsd: number;
  feeTierPct: number;
  annualizedVolPct: number;
  horizonDays: number;
}

export interface ClmmPayoffPoint {
  priceRatio: number;
  priceUsd: number;
  ilPct: number;
  netVsHodlPct: number;
  inRange: boolean;
}

export interface ClmmLpResult {
  pLower: number;
  pUpper: number;
  concentrationMultiplier: number;
  baseFullRangeAprPct: number;
  concentratedAprPct: number;
  outOfRangeProbPct: number;
  estimatedFeeYieldPct: number;
  ilAt1SigmaPct: number;
  breakevenDays: number | null;
  payoffCurve: ClmmPayoffPoint[];
}

export interface PortfolioAssetSeries {
  symbol: string;
  mint: string;
  valueUsd: number;
  returns: number[];
}

export interface PortfolioStressResult {
  totalUsd: number;
  portfolioBetaVsSol: number;
  projectedCrashUsd: number;
  projectedCrashPct: number;
  assetBetas: Array<{ symbol: string; weightPct: number; betaVsSol: number; crashLossUsd: number }>;
  correlationMatrix: number[][];
}

function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}

export function computeOhlcvRiskMetrics(candles: OhlcvCandle[]): OhlcvRiskMetrics {
  const sorted = [...candles].sort((a, b) => a[0] - b[0]);
  if (sorted.length < 2) {
    const p = sorted[0]?.[4] ?? 0;
    return {
      candleCount: sorted.length,
      currentPrice: p,
      periodReturnPct: 0,
      annualizedVolPct: 0,
      atr14Pct: 0,
      maxDrawdownPct: 0,
      var95DailyPct: 0,
      var99DailyPct: 0,
      dailyLogReturns: [],
    };
  }

  const closes = sorted.map((c) => c[4]);
  const returns: number[] = [];
  const trueRangesPct: number[] = [];
  let peak = closes[0];
  let maxDd = 0;

  for (let i = 1; i < sorted.length; i++) {
    const prevClose = sorted[i - 1][4];
    const high = sorted[i][2];
    const low = sorted[i][3];
    const close = sorted[i][4];

    if (prevClose > 0 && close > 0) {
      returns.push(Math.log(close / prevClose));
      const tr = Math.max(high - low, Math.abs(high - prevClose), Math.abs(low - prevClose));
      trueRangesPct.push((tr / close) * 100);
    }

    if (close > peak) peak = close;
    if (peak > 0) {
      const dd = ((peak - close) / peak) * 100;
      if (dd > maxDd) maxDd = dd;
    }
  }

  const mean = returns.reduce((a, b) => a + b, 0) / Math.max(1, returns.length);
  const variance =
    returns.reduce((acc, r) => acc + (r - mean) ** 2, 0) / Math.max(1, returns.length - 1);
  const dailyStd = Math.sqrt(variance);
  const annualizedVolPct = dailyStd * Math.sqrt(365) * 100;

  const recentTr = trueRangesPct.slice(-14);
  const atr14Pct =
    recentTr.length > 0 ? recentTr.reduce((a, b) => a + b, 0) / recentTr.length : 0;

  const firstClose = closes[0];
  const lastClose = closes[closes.length - 1];
  const periodReturnPct = firstClose > 0 ? ((lastClose - firstClose) / firstClose) * 100 : 0;

  return {
    candleCount: sorted.length,
    currentPrice: lastClose,
    periodReturnPct,
    annualizedVolPct,
    atr14Pct,
    maxDrawdownPct: maxDd,
    var95DailyPct: 1.64485 * dailyStd * 100,
    var99DailyPct: 2.32635 * dailyStd * 100,
    dailyLogReturns: returns,
  };
}

export function computeExecutionAwareKelly(params: KellySizingParams): KellySizingResult {
  const p = Math.max(0.01, Math.min(0.99, params.winRatePct / 100));
  const r = Math.max(0.1, params.rewardRiskRatio);
  const stopPct = Math.max(0.25, params.stopLossPct);
  const maxLev = Math.max(1, params.leverage);
  const feeBps = params.feeBps ?? 25;

  const rawKelly = Math.max(0, p - (1 - p) / r);
  const fractionalKelly = Math.min(0.25, rawKelly * Math.max(0.05, params.kellyFraction));
  const riskBudgetUsd = params.accountUsd * fractionalKelly;

  const maxNotional = params.accountUsd * maxLev;
  const targetNotional = riskBudgetUsd / (stopPct / 100);
  const notionalUsd = Math.min(maxNotional, targetNotional);
  const effectiveLeverage = params.accountUsd > 0 ? notionalUsd / params.accountUsd : 0;

  // Constant-product AMM one-way price impact
  const reserve = Math.max(0, params.poolReserveUsd);
  const slippagePct = reserve > 0 ? (notionalUsd / (2 * reserve + notionalUsd)) * 100 : 0;
  const roundTripCostPct = 2 * slippagePct + (2 * feeBps) / 100;

  const netWinPct = Math.max(0, r * stopPct - roundTripCostPct);
  const netLossPct = stopPct + roundTripCostPct;
  const adjustedRewardRisk = netLossPct > 0 ? netWinPct / netLossPct : 0;
  const evPerDollarRisked = p * adjustedRewardRisk - (1 - p);

  const rawAdjKelly =
    adjustedRewardRisk > 0 ? Math.max(0, p - (1 - p) / adjustedRewardRisk) : 0;
  const adjustedKellyPct = Math.min(25, rawAdjKelly * params.kellyFraction * 100);

  const verdict: KellySizingResult['verdict'] =
    evPerDollarRisked <= 0 ? 'NO_EDGE' : slippagePct < 2.5 ? 'EDGE_POSITIVE' : 'MARGINAL';

  return {
    rawKellyPct: rawKelly * 100,
    fractionalKellyPct: fractionalKelly * 100,
    riskBudgetUsd,
    notionalUsd,
    effectiveLeverage,
    slippagePct,
    roundTripCostPct,
    adjustedRewardRisk,
    evPerDollarRisked,
    adjustedKellyPct,
    verdict,
  };
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function runMonteCarloSimulation(params: MonteCarloParams): MonteCarloResult {
  const paths = Math.max(50, Math.min(1000, params.paths ?? 500));
  const trades = Math.max(5, Math.min(200, params.tradesCount));
  const p = Math.max(0.01, Math.min(0.99, params.winRatePct / 100));
  const r = Math.max(0.1, params.rewardRiskRatio);
  const riskFrac = Math.max(0, Math.min(0.95, params.riskPerTradePct / 100));
  const ruinFloor = params.initialEquity * (1 - (params.ruinDrawdownPct ?? 50) / 100);
  const targetEquity = params.initialEquity * (params.targetMultiple ?? 2);
  const rand = createMulberry32(params.seed ?? 421337);

  const equityByStep: number[][] = Array.from({ length: trades + 1 }, () => []);
  let ruinCount = 0;
  let targetHitCount = 0;

  for (let s = 0; s < paths; s++) {
    let eq = params.initialEquity;
    let ruined = false;
    let hitTarget = false;
    equityByStep[0].push(eq);

    for (let t = 1; t <= trades; t++) {
      const won = rand() < p;
      const riskDollars = eq * riskFrac;
      eq = Math.max(0, won ? eq + riskDollars * r : eq - riskDollars);
      if (eq <= ruinFloor) ruined = true;
      if (eq >= targetEquity) hitTarget = true;
      equityByStep[t].push(eq);
    }
    if (ruined) ruinCount++;
    if (hitTarget) targetHitCount++;
  }

  const p10Curve: number[] = [];
  const p50Curve: number[] = [];
  const p90Curve: number[] = [];

  for (let t = 0; t <= trades; t++) {
    const col = equityByStep[t].sort((a, b) => a - b);
    p10Curve.push(col[Math.floor(col.length * 0.1)]);
    p50Curve.push(col[Math.floor(col.length * 0.5)]);
    p90Curve.push(col[Math.min(col.length - 1, Math.floor(col.length * 0.9))]);
  }

  return {
    p10Curve,
    p50Curve,
    p90Curve,
    ruinProbabilityPct: (ruinCount / paths) * 100,
    targetHitPct: (targetHitCount / paths) * 100,
    medianFinalEquity: p50Curve[p50Curve.length - 1],
    p10FinalEquity: p10Curve[p10Curve.length - 1],
    p90FinalEquity: p90Curve[p90Curve.length - 1],
  };
}

function clmmValueRatio(p0: number, pa: number, pb: number, p1: number): number {
  const s0 = Math.sqrt(p0);
  const sa = Math.sqrt(pa);
  const sb = Math.sqrt(pb);
  const s1 = Math.sqrt(p1);

  const x0 = 1 / s0 - 1 / sb;
  const y0 = s0 - sa;
  const v0 = x0 * p0 + y0;
  const vHodl = x0 * p1 + y0;

  let x1 = 0;
  let y1 = 0;
  if (p1 <= pa) {
    x1 = 1 / sa - 1 / sb;
  } else if (p1 >= pb) {
    y1 = sb - sa;
  } else {
    x1 = 1 / s1 - 1 / sb;
    y1 = s1 - sa;
  }
  const vLp = x1 * p1 + y1;
  if (v0 <= 0 || vHodl <= 0) return 0;
  return ((vLp - vHodl) / vHodl) * 100;
}

export function computeClmmLpAnalysis(params: ClmmLpParams): ClmmLpResult {
  const p0 = Math.max(1e-9, params.currentPrice);
  const minPct = Math.min(-2, params.minPricePct);
  const maxPct = Math.max(2, params.maxPricePct);
  const pLower = p0 * (1 + minPct / 100);
  const pUpper = p0 * (1 + maxPct / 100);

  const ratioSqrt = Math.sqrt(pLower / pUpper);
  const concentrationMultiplier = Math.min(25, Math.max(1, 1 / Math.max(0.04, 1 - ratioSqrt)));

  const baseFullRangeAprPct =
    params.poolReserveUsd > 0
      ? ((params.poolVolume24hUsd * (params.feeTierPct / 100) * 365) / params.poolReserveUsd) * 100
      : 0;
  // Account for existing pool TVL already concentrated near spot (~4x baseline width)
  const EFFECTIVE_POOL_CONCENTRATION = 4.0;
  const relativeShareMult = Math.max(
    0.5,
    Math.min(3.0, concentrationMultiplier / EFFECTIVE_POOL_CONCENTRATION)
  );
  const concentratedAprPct = baseFullRangeAprPct * relativeShareMult;

  const sigmaT = Math.max(0.01, (params.annualizedVolPct / 100) * Math.sqrt(params.horizonDays / 365));
  const zLow = Math.log(pLower / p0) / sigmaT;
  const zHigh = Math.log(pUpper / p0) / sigmaT;
  const inRangeProb = Math.max(0, Math.min(1, normalCdf(zHigh) - normalCdf(zLow)));
  const outOfRangeProbPct = (1 - inRangeProb) * 100;

  const estimatedFeeYieldPct =
    (concentratedAprPct / 100) * (params.horizonDays / 365) * (0.4 + 0.6 * inRangeProb) * 100;

  const ilAt1SigmaPct = clmmValueRatio(p0, pLower, pUpper, p0 * Math.exp(-sigmaT));
  const dailyFeePct = (concentratedAprPct / 365) * (0.4 + 0.6 * inRangeProb);
  const breakevenDays =
    dailyFeePct > 0.0001 ? Math.abs(ilAt1SigmaPct) / dailyFeePct : null;

  const payoffCurve: ClmmPayoffPoint[] = [];
  for (let i = 0; i <= 20; i++) {
    const priceRatio = 0.5 + i * 0.075; // 0.50x .. 2.00x
    const priceUsd = p0 * priceRatio;
    const ilPct = clmmValueRatio(p0, pLower, pUpper, priceUsd);
    const inRange = priceUsd >= pLower && priceUsd <= pUpper;
    const feeEarned = inRange ? estimatedFeeYieldPct : estimatedFeeYieldPct * 0.45;
    payoffCurve.push({
      priceRatio,
      priceUsd,
      ilPct,
      netVsHodlPct: ilPct + feeEarned,
      inRange,
    });
  }

  return {
    pLower,
    pUpper,
    concentrationMultiplier,
    baseFullRangeAprPct,
    concentratedAprPct,
    outOfRangeProbPct,
    estimatedFeeYieldPct,
    ilAt1SigmaPct,
    breakevenDays,
    payoffCurve,
  };
}

function pearsonCorrelation(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 3) return 0;
  const sa = a.slice(-n);
  const sb = b.slice(-n);
  const ma = sa.reduce((x, y) => x + y, 0) / n;
  const mb = sb.reduce((x, y) => x + y, 0) / n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const xa = sa[i] - ma;
    const xb = sb[i] - mb;
    num += xa * xb;
    da += xa * xa;
    db += xb * xb;
  }
  const denom = Math.sqrt(da * db);
  return denom > 0 ? Math.max(-1, Math.min(1, num / denom)) : 0;
}

function betaVsBenchmark(asset: number[], bench: number[]): number {
  const n = Math.min(asset.length, bench.length);
  if (n < 3) return 1;
  const sa = asset.slice(-n);
  const sb = bench.slice(-n);
  const ma = sa.reduce((x, y) => x + y, 0) / n;
  const mb = sb.reduce((x, y) => x + y, 0) / n;
  let cov = 0;
  let varB = 0;
  for (let i = 0; i < n; i++) {
    cov += (sa[i] - ma) * (sb[i] - mb);
    varB += (sb[i] - mb) ** 2;
  }
  return varB > 0 ? cov / varB : 1;
}

export function computePortfolioStress(
  assets: PortfolioAssetSeries[],
  solReturns: number[],
  solCrashPct = -30
): PortfolioStressResult {
  const totalUsd = assets.reduce((sum, a) => sum + Math.max(0, a.valueUsd), 0);

  const assetBetas = assets.map((asset) => {
    const weight = totalUsd > 0 ? asset.valueUsd / totalUsd : 0;
    const beta =
      asset.symbol === 'SOL'
        ? 1
        : asset.symbol === 'USDC' || asset.symbol === 'USDT'
          ? 0
          : betaVsBenchmark(asset.returns, solReturns);
    const crashLossUsd = asset.valueUsd * ((beta * solCrashPct) / 100);
    return {
      symbol: asset.symbol,
      weightPct: weight * 100,
      betaVsSol: beta,
      crashLossUsd,
    };
  });

  const portfolioBetaVsSol = assetBetas.reduce(
    (sum, item) => sum + (item.weightPct / 100) * item.betaVsSol,
    0
  );
  const projectedCrashPct = portfolioBetaVsSol * solCrashPct;
  const projectedCrashUsd = totalUsd * (projectedCrashPct / 100);

  const correlationMatrix = assets.map((a, i) =>
    assets.map((b, j) => (i === j ? 1 : pearsonCorrelation(a.returns, b.returns)))
  );

  return {
    totalUsd,
    portfolioBetaVsSol,
    projectedCrashUsd,
    projectedCrashPct,
    assetBetas,
    correlationMatrix,
  };
}
