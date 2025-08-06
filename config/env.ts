// Environment configuration
export const ENV = {
  SUPABASE_URL: 'https://erkzfovpbwqhcepggmgw.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVya3pmb3ZwYndxaGNlcGdnbWd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyOTY2MDIsImV4cCI6MjA2ODg3MjYwMn0.rPyjy2PzG_0pZh19tcD5jCjtPD9x1oJTZdG3_GI7Juw',
} as const;

// Validation
if (!ENV.SUPABASE_URL || !ENV.SUPABASE_ANON_KEY) {
  console.error('❌ Missing environment configuration');
  throw new Error('Environment configuration is incomplete');
}

console.log('✅ Environment configuration loaded');
console.log('📍 Supabase URL:', ENV.SUPABASE_URL.substring(0, 30) + '...'); 