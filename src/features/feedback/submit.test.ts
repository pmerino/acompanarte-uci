import { test } from 'node:test';
import assert from 'node:assert/strict';
import { submitFeedback } from './submit.ts';
import type { FeedbackPayload } from './payload.ts';

const payload: FeedbackPayload = {
  language: 'es',
  app_version: '1.0.0',
  role: 'family',
  usefulness: 5,
  clarity: 'yes',
  best_section: 'safety',
  comment: null,
};
const opts = { endpoint: 'https://example.test/rest/v1/app_feedback', key: 'pk_test' };

test('submitFeedback: 201 → ok, con la petición esperada', async () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(null, { status: 201 });
  }) as unknown as typeof fetch;

  assert.deepEqual(await submitFeedback(payload, { ...opts, fetchImpl }), { ok: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, opts.endpoint);
  assert.equal(calls[0].init.method, 'POST');
  const headers = new Headers(calls[0].init.headers);
  assert.equal(headers.get('apikey'), 'pk_test');
  assert.equal(headers.get('content-type'), 'application/json');
  assert.equal(headers.get('prefer'), 'return=minimal');
  assert.deepEqual(JSON.parse(calls[0].init.body as string), payload);
});

for (const status of [400, 401, 500]) {
  test(`submitFeedback: respuesta ${status} → server`, async () => {
    const fetchImpl = (async () => new Response('{}', { status })) as unknown as typeof fetch;
    assert.deepEqual(await submitFeedback(payload, { ...opts, fetchImpl }), {
      ok: false,
      reason: 'server',
    });
  });
}

test('submitFeedback: fallo de red → network', async () => {
  const fetchImpl = (async () => {
    throw new TypeError('Failed to fetch');
  }) as unknown as typeof fetch;
  assert.deepEqual(await submitFeedback(payload, { ...opts, fetchImpl }), {
    ok: false,
    reason: 'network',
  });
});

test('submitFeedback: sin respuesta dentro del plazo → network', async () => {
  const fetchImpl = ((_url: string, init: RequestInit) =>
    new Promise((_resolve, reject) => {
      init.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
    })) as unknown as typeof fetch;
  assert.deepEqual(await submitFeedback(payload, { ...opts, fetchImpl, timeoutMs: 20 }), {
    ok: false,
    reason: 'network',
  });
});

test('submitFeedback: sin endpoint configurado → server, sin llamar a la red', async () => {
  let called = false;
  const fetchImpl = (async () => {
    called = true;
    return new Response(null, { status: 201 });
  }) as unknown as typeof fetch;
  assert.deepEqual(await submitFeedback(payload, { endpoint: '', key: '', fetchImpl }), {
    ok: false,
    reason: 'server',
  });
  assert.equal(called, false);
});
