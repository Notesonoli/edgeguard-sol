import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import worker, { isValidSolanaAddress, type EdgeGuardEnv } from '../src/index.ts';

const baseEnv: EdgeGuardEnv = {
  ALLOWED_NETWORK: 'solana',
  COINGECKO_API_KEY: 'test-key-not-real',
};

describe('edgeguard-sol worker', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('serves the EdgeGuard HTML terminal on GET / with valid inline JS syntax', async () => {
    const res = await worker.fetch(new Request('https://edgeguard.example/'), baseEnv);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('Content-Type') || '', /text\/html/);
    const html = await res.text();
    assert.ok(html.includes('EdgeGuard'));
    assert.ok(html.includes('CoinGecko'));

    const match = html.match(/<script>([\s\S]*)<\/script>/);
    assert.ok(match && match[1], 'Expected inline script block');
    // Verify client JS parses cleanly with zero syntax errors
    assert.doesNotThrow(() => new Function(match[1]));
  });

  it('returns health status and validates Solana addresses', async () => {
    assert.equal(isValidSolanaAddress('So11111111111111111111111111111111111111112'), true);
    assert.equal(isValidSolanaAddress('bad'), false);

    const res = await worker.fetch(new Request('https://edgeguard.example/api/health'), baseEnv);
    assert.equal(res.status, 200);
    const json = (await res.json()) as { ok: boolean; configured: boolean };
    assert.equal(json.ok, true);
    assert.equal(json.configured, true);
  });

  it('forwards OHLCV pool requests with x-cg-pro-api-key header', async () => {
    const mockFetch = mock.method(globalThis, 'fetch', async () =>
      new Response(JSON.stringify({ data: { attributes: { ohlcv_list: [] } } }), { status: 200 })
    );
    const pool = '58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2';
    const res = await worker.fetch(
      new Request(`https://edgeguard.example/api/solana/pool/${pool}/ohlcv?timeframe=day`),
      baseEnv
    );
    assert.equal(res.status, 200);
    assert.equal(mockFetch.mock.callCount(), 1);
    const [url, init] = mockFetch.mock.calls[0].arguments;
    assert.match(String(url), /\/onchain\/networks\/solana\/pools\/58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2\/ohlcv\/day/);
    assert.equal((init?.headers as Record<string, string>)['x-cg-pro-api-key'], 'test-key-not-real');
  });

  it('rejects disallowed RPC methods with 403', async () => {
    const res = await worker.fetch(
      new Request('https://edgeguard.example/api/solana/rpc/devnet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'requestAirdrop', params: [] }),
      }),
      baseEnv
    );
    assert.equal(res.status, 403);
  });
});
