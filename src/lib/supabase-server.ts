import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr';
import { Request, Response } from 'express';

// Express implementation adhering to the @supabase/ssr getAll/setAll rules
export const createSupabaseServerClient = (req: Request, res: Response) => {
  return createServerClient(
    process.env.VITE_SUPABASE_URL!,
    process.env.VITE_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          const cookies = parseCookieHeader(req.headers.cookie ?? '');
          return Object.keys(cookies).map((name) => ({ name, value: cookies[name] }));
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            const serialized = serializeCookieHeader(name, value, options);
            const currentCookies = res.getHeader('Set-Cookie') || [];
            const newCookies = Array.isArray(currentCookies)
              ? [...currentCookies, serialized]
              : [currentCookies as string, serialized];
            res.setHeader('Set-Cookie', newCookies);
          });
        },
      },
    }
  );
};
