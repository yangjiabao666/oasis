// npm install @supabase/supabase-js
import { createClient } from "@supabase/supabase-js";
export const supabaseUrl = "https://ubeahcstmaunmjxvqyxx.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViZWFoY3N0bWF1bm1qeHZxeXh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyNDA5ODQsImV4cCI6MjA2ODgxNjk4NH0.PdRNFUOlL5k7juUe1tHfRX2PbUFG-yDS5Os_D_gXWgY";
const supabase = createClient(supabaseUrl, supabaseKey);
export default supabase;
