import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your CostGuardAI account',
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="text-emerald-500 text-2xl font-bold">⚡</span>
            <span className="text-slate-100 font-bold text-xl">CostGuardAI</span>
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-slate-100">Welcome back</h1>
          <p className="mt-2 text-slate-400 text-sm">Sign in to your account</p>
        </div>

        {/* Form */}
        <div className="card p-8">
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                placeholder="you@company.com"
                className="input"
                autoComplete="email"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-300">Password</label>
                <Link href="/forgot-password" className="text-xs text-emerald-400 hover:text-emerald-300">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                className="input"
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="btn-primary w-full mt-2">
              Sign In
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-emerald-400 hover:text-emerald-300 font-medium">
              Create one free
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
