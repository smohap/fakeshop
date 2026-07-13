import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabaseEnv } from '@/lib/supabase/env'

/**
 * Refreshes the Supabase auth session cookie on every matched request so Server
 * Components always see a fresh session. Skipped entirely when Supabase isn't
 * configured (auth-disabled fallback).
 */
export async function middleware(request: NextRequest) {
  if (!hasSupabaseEnv) return NextResponse.next()

  let response = NextResponse.next({ request })

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        )
      },
    },
  })

  // Touch the user to trigger a token refresh when needed.
  await supabase.auth.getUser()

  return response
}

export const config = {
  // Run on the Node.js runtime (Fluid Compute) rather than Edge — the Supabase
  // SSR client pulls in modules the Edge runtime rejects.
  runtime: 'nodejs',
  // Run on everything except static assets and image files.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
