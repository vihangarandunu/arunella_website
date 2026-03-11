import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://glofzdvbsrorlrcvzzfq.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdsb2Z6ZHZic3JvcmxyY3Z6emZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA3NDc2NzEsImV4cCI6MjA4NjMyMzY3MX0.rDbanZVVwFRXkPX3yGBYpmIZQMyCEccl_3duHkGpGUg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  const { data: d1, error: e1 } = await supabase.from('users').insert([{
    id: '00000000-0000-0000-0000-000000000000',
    email: 'test@test.com',
    name: 'Test',
    role: 'public',
    mobile_number: '1234567890'
  }]);
  console.log('users insert error:', e1);
}
run();
