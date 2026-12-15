const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

const TRANSIENT_HTTP_STATUSES = new Set([502, 503, 504, 520, 521, 522, 523, 524, 525, 526]);
const RETRY_DELAYS_MS = [400, 1000];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isTransientNetworkError(err) {
  const msg = String(err?.message || '').toLowerCase();
  const code = String(err?.cause?.code || err?.code || '').toUpperCase();
  return (
    msg.includes('fetch failed') ||
    msg.includes('network') ||
    code === 'ECONNRESET' ||
    code === 'ETIMEDOUT' ||
    code === 'EAI_AGAIN' ||
    code === 'UND_ERR_CONNECT_TIMEOUT' ||
    code === 'UND_ERR_SOCKET'
  );
}

/**
 * Wraps fetch with bounded retries for transient Cloudflare/Supabase
 * hibernation edge errors (e.g., 526/502/503/504) and temporary socket resets.
 */
async function resilientFetch(input, init) {
  const maxAttempts = RETRY_DELAYS_MS.length + 1;
  let lastError;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const response = await globalThis.fetch(input, init);
      if (!TRANSIENT_HTTP_STATUSES.has(response.status) || attempt === maxAttempts - 1) {
        return response;
      }
      if (response.body && typeof response.body.cancel === 'function') {
        response.body.cancel().catch(() => {});
      }
      await sleep(RETRY_DELAYS_MS[attempt]);
    } catch (err) {
      lastError = err;
      if (!isTransientNetworkError(err) || attempt === maxAttempts - 1) {
        throw err;
      }
      await sleep(RETRY_DELAYS_MS[attempt]);
    }
  }

  throw lastError;
}

function isSupabaseConfigured() {
  if (process.env.USE_LOCAL_DB === 'true') return false;
  return Boolean(
    supabaseUrl &&
    supabaseSecretKey &&
    !supabaseSecretKey.includes('PASTE_YOUR_')
  );
}

let supabase = null;
if (isSupabaseConfigured()) {
  supabase = createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    },
    global: {
      fetch: resilientFetch
    }
  });
}

async function probeSupabase() {
  if (!supabase) return { ok: false, reason: 'not_configured' };
  const { error } = await supabase.from('platform_settings').select('id').limit(1);
  if (error) return { ok: false, error };
  return { ok: true };
}

module.exports = {
  supabase,
  isSupabaseConfigured,
  probeSupabase
};
