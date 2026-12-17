// Pure module: no React Native imports and no "@/" alias (see payload.ts).
import type { FeedbackPayload } from './payload';

export type SubmitResult = { ok: true } | { ok: false; reason: 'network' | 'server' };

interface SubmitOptions {
  endpoint: string;
  key: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

/** Sends one feedback row. Never throws. */
export async function submitFeedback(
  payload: FeedbackPayload,
  { endpoint, key, fetchImpl = fetch, timeoutMs = 10000 }: SubmitOptions
): Promise<SubmitResult> {
  if (!endpoint || !key) return { ok: false, reason: 'server' };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        apikey: key,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    return response.ok ? { ok: true } : { ok: false, reason: 'server' };
  } catch {
    return { ok: false, reason: 'network' };
  } finally {
    clearTimeout(timer);
  }
}
