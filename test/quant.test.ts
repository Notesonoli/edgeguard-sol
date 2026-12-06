import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeClmmLpAnalysis,
  computeExecutionAwareKelly,
  computeOhlcvRiskMetrics,
  computePortfolioStress,
  runMonteCarloSimulation,
  type OhlcvCandle,
} from '../src/quant.ts';

describe('EdgeGuard Quant Engine', () => {
  it('computes OHLCV volatility, ATR, max drawdown, and VaR accurately', () => {
    const candles: OhlcvCandle[] = [
      [1, 100, 105, 98, 100, 1000],
      [2, 100, 112, 99, 110, 1200],
      [3, 110, 115, 85, 88, 1500],
      [4, 88, 96, 86, 95, 1100],
      [5, 95, 106, 94, 105, 1300],
    ];
    const m = computeOhlcvRiskMetrics(candles);
    assert.equal(m.currentPrice, 105);
    assert.equal(Math.round(m.periodReturnPct), 5);
    assert.equal(Math.round(m.maxDrawdownPct), 20); // peak 110 -> trough 88 = 20%
    assert.ok(m.annualizedVolPct > 50);
    assert.ok(m.var95DailyPct > 0);
  });

  it('adjusts Kelly sizing for AMM pool slippage and detects negative edge', () => {
    const good = computeExecutionAwareKelly({
      accountUsd: 1000,
      winRatePct: 55,
      rewardRiskRatio: 2.0,
      stopLossPct: 5,
      leverage: 3,
      kellyFraction: 0.5,
      poolReserveUsd: 5_000_000,
    });
    assert.equal(good.verdict, 'EDGE_POSITIVE');
    assert.ok(good.rawKellyPct > 30);
    assert.ok(good.slippagePct < 0.2);

    const illiquid = computeExecutionAwareKelly({
      accountUsd: 50_000,
      winRatePct: 52,
      rewardRiskRatio: 1.5,
      stopLossPct: 3,
      leverage: 5,
      kellyFraction: 1.0,
      poolReserveUsd: 8_000,
    });
    assert.equal(illiquid.verdict, 'NO_EDGE');
    assert.ok(illiquid.slippagePct > 5);
  });

  it('produces deterministic Monte Carlo fan curves and bounded probabilities', () => {
    const sim1 = runMonteCarloSimulation({
      initialEquity: 1000,
      riskPerTradePct: 5,
      winRatePct: 55,
      rewardRiskRatio: 2,
      tradesCount: 40,
      paths: 300,
      seed: 999,
    });
    const sim2 = runMonteCarloSimulation({
      initialEquity: 1000,
      riskPerTradePct: 5,
      winRatePct: 55,
      rewardRiskRatio: 2,
      tradesCount: 40,
      paths: 300,
      seed: 999,
    });
    assert.deepEqual(sim1.p50Curve, sim2.p50Curve);
    assert.ok(sim1.p90FinalEquity >= sim1.medianFinalEquity);
    assert.ok(sim1.medianFinalEquity >= sim1.p10FinalEquity);
  });

  it('computes CLMM concentration, negative IL away from entry, and Out-of-Range probability', () => {
    const lp = computeClmmLpAnalysis({
      capitalUsd: 2000,
      currentPrice: 100,
      minPricePct: -20,
      maxPricePct: 25,
      poolReserveUsd: 1_000_000,
      poolVolume24hUsd: 2_500_000,
      feeTierPct: 0.25,
      annualizedVolPct: 80,
      horizonDays: 30,
    });
    assert.ok(lp.concentrationMultiplier > 3);
    assert.ok(lp.concentratedAprPct > lp.baseFullRangeAprPct);
    assert.ok(lp.ilAt1SigmaPct < 0);
    assert.ok(lp.outOfRangeProbPct > 0 && lp.outOfRangeProbPct < 100);
    assert.equal(lp.payoffCurve.length, 21);

    // Realistic SOL/USDC 0.04% fee-tier APR check (~$4.87M TVL, ~$22.26M 24h vol)
    const solUsdc = computeClmmLpAnalysis({
      capitalUsd: 2500,
      currentPrice: 62.11,
      minPricePct: -20,
      maxPricePct: 25,
      poolReserveUsd: 4_870_000,
      poolVolume24hUsd: 22_260_000,
      feeTierPct: 0.04,
      annualizedVolPct: 91.9,
      horizonDays: 30,
    });
    assert.ok(solUsdc.concentratedAprPct >= 50 && solUsdc.concentratedAprPct <= 150);
  });

  it('computes portfolio Beta vs SOL and -30% crash drawdown impact', () => {
    const solReturns = [0.02, -0.03, 0.04, -0.05, 0.01];
    const jupReturns = [0.03, -0.045, 0.06, -0.075, 0.015]; // 1.5x beta to SOL
    const stress = computePortfolioStress(
      [
        { symbol: 'SOL', mint: 'sol', valueUsd: 500, returns: solReturns },
        { symbol: 'JUP', mint: 'jup', valueUsd: 500, returns: jupReturns },
      ],
      solReturns,
      -30
    );
    assert.equal(stress.totalUsd, 1000);
    assert.ok(Math.abs(stress.portfolioBetaVsSol - 1.25) < 0.05);
    assert.ok(stress.projectedCrashUsd < -350 && stress.projectedCrashUsd > -400);
  });
});
