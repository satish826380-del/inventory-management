import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yxwvhkislhyqoybkhyve.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl4d3Zoa2lzbGh5cW95YmtoeXZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3ODU1NTMsImV4cCI6MjA5MzM2MTU1M30.n8rkgEwHysvkiKkdUpr9O_hCdQaY9ItE6wqOGN2xadg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
