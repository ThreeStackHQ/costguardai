import { auth } from '@/auth'
import { NextResponse } from 'next/server'

const PROTECTED_PREFIXES = ['/dashboard', '/analytics', '/budgets', '/providers', '/settings', '/billing']

export default auth((req) => {
  const { pathname } = req.nextUrl
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  if (!req.auth && isProtected) {
    return NextResponse.redirect(new URL('/login', req.url))
  }
})

export const config = {
  matcher: ['/((?!api/cron|api/webhooks|api/auth|_next|favicon|login|$).*)'],
}
