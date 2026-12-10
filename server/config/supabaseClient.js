const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

function isSupabaseConfigured() {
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
    }
  });
}

module.exports = {
  supabase,
  isSupabaseConfigured
};
