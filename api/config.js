// Vercel serverless function. Returns ONLY public config to the browser.
// SUPABASE_SERVICE_ROLE_KEY must never be exposed here or in frontend code.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    SUPABASE_URL: process.env.SUPABASE_URL || '',
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || '',
    WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER || ''
  });
}
