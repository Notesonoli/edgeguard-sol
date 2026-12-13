# EdgeGuard — Solana Quant Risk, Kelly Sizing & CLMM Stress-Tester

**EdgeGuard** is an execution-aware quantitative risk terminal for Solana spot/perp traders and Concentrated Liquidity Market Makers (CLMM LPs). Instead of charting prices alone, EdgeGuard answers two questions before you click Swap or Deposit: ***"Are the numbers right, and is the risk handled?"***

- **Live Deployed App:** https://edgeguard-sol.nightshift-oli.workers.dev
- **Watch Demo (2 min):** https://youtu.be/rmQq_S6azQQ
- **Target Network:** Solana (`Mainnet-Beta` & `Devnet` RPC + Solana SPL tokens)
- **Built For:** Superteam Earn — *Long Tail: Trading & Financial Markets with CoinGecko Data*

![EdgeGuard Live Quant Terminal](screenshots/edgeguard-live.png)

---

## Key Features

### 1. Execution-Adjusted Kelly Sizer & 500-Path Monte Carlo
- Pulls live Solana token pricing, liquidity reserves, and 30-day OHLCV candles from CoinGecko Onchain via a secure Cloudflare Worker proxy.
- Automatically screens candidate pools by maturity via the **Pool Hygiene Shield** (rejecting `<10`-day young/wash pools and displaying how many were filtered) and anchors telemetry on deep, established liquidity (e.g., Raydium CLMM `SOL / USDC`).
- Computes **Annualized Realized Volatility ($\sigma$)**, **ATR-14%**, **30D Max Drawdown**, and **Daily 95% / 99% Parametric VaR**, plus plots a **30D CoinGecko OHLCV Price & Drawdown Envelope** canvas below the sizer.
- Includes one-click **`Use 1.5× ATR`** stop-loss auto-calibration alongside Win Rate, Reward:Risk, Stop-Loss %, and fractional Kelly (`0.25x` / `0.50x` / `1.00x`) to compute **Pool-Depth-Aware Notional Size**, AMM slippage, and **Slippage-Adjusted EV / $1** (`EDGE POSITIVE` / `MARGINAL` / `NO EDGE`).
- Simulates **500 deterministic equity paths** over 50 trades to report **50-Trade Ruin Prob (50% DD)**, **2x Equity Hit Prob**, and **Median Terminal Equity** on a live HTML5 `<canvas>` fan chart.

### 2. CLMM LP Stress-Tester (Concentrated Liquidity IL vs. Fee Yield)
- Populated live with canonical `SOL / USDC ★` plus the **20 trending Solana pools** from CoinGecko Onchain, ordered by pool liquidity depth, with automatic **`0.04%` vs `0.25%` fee-tier matching** for tight major pairs.
- Computes concentrated **Capital Multiplier**, **Active-Liquidity Calibrated APR** (normalizing concentration against `4x` baseline pool TVL width to avoid inflated passive-tick projections), **Log-Normal Out-of-Range Probability** using realized OHLCV $\sigma$, and **Impermanent Loss Breakeven Days**.
- Renders the full payoff curve (`0.5x` to `2.0x` entry price) comparing **Net LP vs. HODL (with fees)** against **Pure Impermanent Loss**.

![EdgeGuard CLMM LP Stress-Tester](screenshots/edgeguard-clmm.png)

### 3. Wallet Beta & Crash Stress-Test + OHLCV Correlation Matrix
- Supports **Phantom / Solflare** browser wallets (`Mainnet-Beta` & `Devnet` read-only `getBalance` + `getParsedTokenAccountsByOwner` SPL discovery) plus a one-click **Load Demo Solana Whale** portfolio (`SOL`, `JUP`, `BONK`, `USDC`).
- Calculates empirical **Asset Beta vs. SOL**, **Weighted Portfolio Beta**, **Projected Crash Drawdown** under an interactive `-10%` to `-60%` SOL shock slider, and a live **Pearson ($r$) Return Correlation Matrix** across 30-day CoinGecko OHLCV returns.
- Includes optional wallet message signing (`Sign On-Chain Risk Mandate`) committing your Kelly risk cap in writing.

![EdgeGuard Wallet Beta & Crash Test](screenshots/edgeguard-stress.png)

### 4. Paper-Trading Risk Journal (`localStorage` + Live Mark-to-Market & CSV Export)
- Log pre-sized paper trades directly from Tab 1 into a persistent browser ledger with color-coded Kelly verdict badges, refresh **Unrealized P&L** live against CoinGecko multi-token pricing, and export the full trade ledger via **`↓ Export CSV`**.

---

## How CoinGecko API Is Used

All CoinGecko requests flow strictly through server-side proxy endpoints on the Cloudflare Worker (`src/index.ts`), ensuring `COINGECKO_API_KEY` stays encrypted inside Cloudflare Worker Secrets (`env.COINGECKO_API_KEY`) and is **never exposed to client JavaScript or committed to Git**:

| Worker Endpoint | CoinGecko Onchain API Route | Purpose |
|---|---|---|
| `GET /api/solana/token/:address` | `/api/v3/onchain/networks/solana/tokens/:address?include=top_pools` | Live spot USD price, pool discovery & 24h volume |
| `GET /api/solana/pool/:poolAddress` | `/api/v3/onchain/networks/solana/pools/:poolAddress?include=dex` | Verified mature pool reserves & volume telemetry |
| `GET /api/solana/pool/:poolAddress/ohlcv` | `/api/v3/onchain/networks/solana/pools/:poolAddress/ohlcv/{day\|hour}` | 30-period OHLCV candles for $\sigma$, ATR-14, VaR, drawdown, Beta & Pearson $r$ |
| `GET /api/solana/trending` | `/api/v3/onchain/networks/solana/trending_pools?include=base_token,quote_token,dex` | Live trending Solana pools for the CLMM LP Stress-Tester |
| `GET /api/solana/multi-tokens` | `/api/v3/onchain/networks/solana/tokens/multi/:addresses?include=top_pools` | Batch live prices & pool mapping for Wallet Beta & Paper Journal MTM |

All responses include CoinGecko caching (`45s`–`120s`) and attribution: *"Onchain market & OHLCV data powered by CoinGecko"*.

---

## How Solana Is Used

- **SPL Token Mint Resolution:** Preset blue chips (`SOL`, `JUP`, `BONK`, `WIF`, `RAY`, `PYTH`) plus arbitrary pasted Base58 Solana mint validation (`^[1-9A-HJ-NP-Za-km-z]{32,44}$`).
- **Solana Wallet Standard & Allowlisted RPC (`POST /api/solana/rpc/mainnet-beta|devnet`):** Connects Phantom/Solflare, queries `getBalance` and `getParsedTokenAccountsByOwner` through a strict JSON-RPC allowlist, and lets users sign a non-custodial Risk Mandate message (`signMessage`).
- **Pre-Sized Execution Handoff:** Generates direct deep links (`https://jup.ag/swap/USDC-<mint>`) only after Kelly sizing and slippage checks pass.

---

## Run it locally

Requirements: Node.js 22+ and a CoinGecko API key (Analyst or Pro).

```bash
git clone https://github.com/Notesonoli/edgeguard-sol.git
cd edgeguard-sol
npm install

# Wrangler reads local secrets from .dev.vars (already in .gitignore)
cp .env.example .dev.vars        # then put your key in .dev.vars

npm run dev                      # wrangler dev, open http://localhost:8787
npm test                         # quant engine + Worker route tests
```

Or skip setup and use the live app: https://edgeguard-sol.nightshift-oli.workers.dev

To deploy your own Worker instance with Wrangler:

```bash
npx wrangler secret put COINGECKO_API_KEY
npx wrangler deploy
```

> Onchain market & OHLCV data powered by [CoinGecko](https://www.coingecko.com/en/api).
