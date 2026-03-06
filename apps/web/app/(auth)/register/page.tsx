import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create your free CostGuardAI account',
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="text-emerald-500 text-2xl font-bold">⚡</span>
            <span className="text-slate-100 font-bold text-xl">CostGuardAI</span>
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-slate-100">Start for free</h1>
          <p className="mt-2 text-slate-400 text-sm">
            No credit card required · Setup in 5 minutes
          </p>
        </div>

        {/* Form */}
        <div className="card p-8">
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  First name
                </label>
                <input
                  type="text"
                  placeholder="Jane"
                  className="input"
                  autoComplete="given-name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Last name
                </label>
                <input
                  type="text"
                  placeholder="Smith"
                  className="input"
                  autoComplete="family-name"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Work email
              </label>
              <input
                type="email"
                placeholder="jane@company.com"
                className="input"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                placeholder="At least 12 characters"
                className="input"
                autoComplete="new-password"
              />
            </div>
            <button type="submit" className="btn-primary w-full mt-2">
              Create Free Account →
            </button>
          </form>

          <p className="mt-4 text-xs text-slate-500 text-center">
            By signing up you agree to our{' '}
            <Link href="/terms" className="text-emerald-400 hover:text-emerald-300">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-emerald-400 hover:text-emerald-300">
              Privacy Policy
            </Link>
          </p>

          <div className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-medium">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
