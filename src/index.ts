import { renderAppHtml } from './ui.ts';

export interface EdgeGuardEnv {
  ALLOWED_NETWORK: string;
  COINGECKO_API_KEY?: string;
}

const COINGECKO_PRO_BASE = 'https://pro-api.coingecko.com/api/v3/onchain';
const GECKOTERMINAL_BASE = 'https://api.geckoterminal.com/api/v2';
const SOLANA_ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const MAX_MULTI_ADDRESSES = 30;

const RPC_UPSTREAMS: Record<'devnet' | 'mainnet-beta', string[]> = {
  devnet: [
    'https://solana-devnet.api.onfinality.io/public',
    'https://api.devnet.solana.com',
  ],
  'mainnet-beta': [
    'https://solana-rpc.publicnode.com',
    'https://api.mainnet-beta.solana.com',
  ],
};

const ALLOWED_RPC_METHODS = new Set([
  'getBalance',
  'getParsedTokenAccountsByOwner',
  'getLatestBlockhash',
  'getAccountInfo',
  'getSlot',
  'getSignatureStatuses',
]);

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export function isValidSolanaAddress(value: string): boolean {
  return SOLANA_ADDRESS_RE.test(value.trim());
}

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function logEvent(level: 'info' | 'warn' | 'error', event: string, meta: Record<string, unknown>) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), level, event, ...meta }));
}

async function fetchCoinGeckoOnchain(
  subPath: string,
  env: EdgeGuardEnv,
  request: Request,
  ctx?: ExecutionContext,
  ttlSeconds = 45
): Promise<Response> {
  if (!env.COINGECKO_API_KEY) {
    return jsonResponse(
      { error: 'COINGECKO_API_KEY secret is not configured on EdgeGuard Worker.' },
      503
    );
  }

  const cache = typeof caches !== 'undefined' ? caches.default : undefined;
  const cacheKey = new Request(request.url, { method: 'GET' });
  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      logEvent('info', 'cache_hit', { path: subPath });
      return cached;
    }
  }

  let upstreamRes = await fetch(`${COINGECKO_PRO_BASE}${subPath}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'x-cg-pro-api-key': env.COINGECKO_API_KEY,
    },
  });

  if (!upstreamRes.ok && upstreamRes.status >= 500) {
    upstreamRes = await fetch(`${GECKOTERMINAL_BASE}${subPath}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
  }

  const raw = await upstreamRes.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = { error: 'Invalid JSON returned from CoinGecko upstream.' };
  }

  if (!upstreamRes.ok) {
    logEvent('error', 'upstream_error', { path: subPath, status: upstreamRes.status });
    return jsonResponse(
      { error: 'CoinGecko upstream failed.', status: upstreamRes.status, details: parsed },
      upstreamRes.status >= 500 ? 502 : upstreamRes.status
    );
  }

  const response = jsonResponse(parsed, 200, {
    'Cache-Control': `public, max-age=${ttlSeconds}`,
    'X-Data-Attribution': 'Onchain market & OHLCV data powered by CoinGecko',
  });

  if (cache) {
    const putPromise = cache.put(cacheKey, response.clone());
    if (ctx) ctx.waitUntil(putPromise);
    else await putPromise;
  }

  logEvent('info', 'upstream_ok', { path: subPath });
  return response;
}

async function handleSolanaRpc(
  cluster: 'devnet' | 'mainnet-beta',
  request: Request
): Promise<Response> {
  const rawBody = await request.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: 'Invalid JSON-RPC request body.' }, 400);
  }

  const calls = Array.isArray(parsed) ? parsed : [parsed];
  if (calls.length === 0 || calls.length > 10) {
    return jsonResponse({ error: 'Invalid JSON-RPC batch size.' }, 400);
  }

  for (const call of calls) {
    if (
      !call ||
      typeof call !== 'object' ||
      (call as { jsonrpc?: string }).jsonrpc !== '2.0' ||
      typeof (call as { method?: unknown }).method !== 'string'
    ) {
      return jsonResponse({ error: 'Malformed JSON-RPC 2.0 payload.' }, 400);
    }
    const method = (call as { method: string }).method;
    if (!ALLOWED_RPC_METHODS.has(method)) {
      return jsonResponse({ error: `RPC method not permitted: ${method}` }, 403);
    }
  }

  for (const endpoint of RPC_UPSTREAMS[cluster]) {
    try {
      const upstreamRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: rawBody,
      });
      if (upstreamRes.ok) {
        const text = await upstreamRes.text();
        try {
          const parsedRes = JSON.parse(text) as { error?: { code?: number } };
          if (
            !Array.isArray(parsedRes) &&
            (parsedRes?.error?.code === -32000 || parsedRes?.error?.code === -32429)
          ) {
            continue;
          }
        } catch {
          // Return text directly
        }
        return new Response(text, {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
        });
      }
    } catch {
      // Try next RPC upstream
    }
  }

  return jsonResponse({ error: 'Solana RPC upstream error.' }, 502);
}

export default {
  async fetch(request: Request, env: EdgeGuardEnv, ctx?: ExecutionContext): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'POST') {
      if (path === '/api/solana/rpc/devnet') return handleSolanaRpc('devnet', request);
      if (path === '/api/solana/rpc/mainnet-beta') return handleSolanaRpc('mainnet-beta', request);
      return jsonResponse({ error: 'POST endpoint not found.' }, 404);
    }

    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Method not allowed.' }, 405);
    }

    if (path === '/') {
      return new Response(renderAppHtml(), {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    if (path === '/api/health') {
      return jsonResponse({
        ok: true,
        service: 'edgeguard-sol',
        network: env.ALLOWED_NETWORK || 'solana',
        configured: Boolean(env.COINGECKO_API_KEY),
        attribution: 'Onchain market & OHLCV data powered by CoinGecko',
      });
    }

    if (path === '/api/solana/trending') {
      return fetchCoinGeckoOnchain(
        '/networks/solana/trending_pools?include=base_token,quote_token,dex',
        env,
        request,
        ctx,
        45
      );
    }

    if (path.startsWith('/api/solana/token/')) {
      const address = path.slice('/api/solana/token/'.length).trim();
      if (!isValidSolanaAddress(address)) {
        return jsonResponse({ error: 'Invalid Solana token address.' }, 400);
      }
      return fetchCoinGeckoOnchain(
        `/networks/solana/tokens/${encodeURIComponent(address)}?include=top_pools`,
        env,
        request,
        ctx,
        45
      );
    }

    if (path.startsWith('/api/solana/pool/') && path.endsWith('/ohlcv')) {
      const poolAddress = path
        .slice('/api/solana/pool/'.length, -'/ohlcv'.length)
        .trim();
      if (!isValidSolanaAddress(poolAddress)) {
        return jsonResponse({ error: 'Invalid Solana pool address.' }, 400);
      }
      const tf = url.searchParams.get('timeframe') === 'hour' ? 'hour' : 'day';
      return fetchCoinGeckoOnchain(
        `/networks/solana/pools/${encodeURIComponent(poolAddress)}/ohlcv/${tf}?aggregate=1&limit=30`,
        env,
        request,
        ctx,
        120
      );
    }

    if (path.startsWith('/api/solana/pool/')) {
      const poolAddress = path.slice('/api/solana/pool/'.length).trim();
      if (!isValidSolanaAddress(poolAddress)) {
        return jsonResponse({ error: 'Invalid Solana pool address.' }, 400);
      }
      return fetchCoinGeckoOnchain(
        `/networks/solana/pools/${encodeURIComponent(poolAddress)}?include=dex`,
        env,
        request,
        ctx,
        45
      );
    }

    if (path === '/api/solana/multi-tokens') {
      const rawAddresses = url.searchParams.get('addresses') || '';
      const addresses = rawAddresses
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (addresses.length === 0 || addresses.length > MAX_MULTI_ADDRESSES) {
        return jsonResponse(
          { error: `Provide 1 to ${MAX_MULTI_ADDRESSES} comma-separated Solana addresses.` },
          400
        );
      }
      const invalid = addresses.find((a) => !isValidSolanaAddress(a));
      if (invalid) {
        return jsonResponse({ error: `Invalid Solana address: ${invalid}` }, 400);
      }
      const joined = addresses.map((a) => encodeURIComponent(a)).join(',');
      return fetchCoinGeckoOnchain(
        `/networks/solana/tokens/multi/${joined}?include=top_pools`,
        env,
        request,
        ctx,
        45
      );
    }

    return jsonResponse({ error: 'Not found' }, 404);
  },
};
