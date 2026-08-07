import { createBrowserClient } from '@supabase/ssr';

let supabaseClient: any = null;

export const createSupabaseBrowserClient = () => {
  if (!supabaseClient) {
    supabaseClient = createBrowserClient(
      import.meta.env.VITE_SUPABASE_URL!,
      import.meta.env.VITE_SUPABASE_ANON_KEY!
    );
  }
  return supabaseClient;
};
