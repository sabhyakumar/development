import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Clean Base URL (No extensions, no trailing slashes)
const supabaseUrl = 'https://jvivfbnlegbunhinybdo.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp2aXZmYm5sZWdidW5oaW55YmRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1NjU5ODQsImV4cCI6MjA5NjE0MTk4NH0.7nzGxtT2MuGR41chFvX-VOUz3xwqSmv3egSCfeBhE9I';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});