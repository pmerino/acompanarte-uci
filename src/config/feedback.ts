// Where "Tu opinión" answers are sent: a Supabase table that only accepts
// anonymous inserts (no read, update or delete). The publishable key is
// public by design; access is limited by the table's row level security.
export const FEEDBACK_ENDPOINT =
  'https://wmfdhjnoijskyftlhfiv.supabase.co/rest/v1/app_feedback';
export const FEEDBACK_KEY = 'sb_publishable_xbLCyEWbuo43C_7CP04C3g_vbkkGk3k';
