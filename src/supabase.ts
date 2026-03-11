/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://glofzdvbsrorlrcvzzfq.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdsb2Z6ZHZic3JvcmxyY3Z6emZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA3NDc2NzEsImV4cCI6MjA4NjMyMzY3MX0.rDbanZVVwFRXkPX3yGBYpmIZQMyCEccl_3duHkGpGUg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
