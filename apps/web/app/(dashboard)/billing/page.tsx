'use client'

import { CheckCircle, CreditCard, RefreshCw, Zap } from 'lucide-react'
import { useState } from 'react'

const PRO_FEATURES = [
  'Unlimited providers',
  '1-year cost history',
  'Slack & Discord alerts',
  'Team workspaces',
  'Priority support',
  'CSV/API export',
]

export default function BillingPage() {
  const [loading, setLoading] = useState(false)

  async function handleUpgrade() {
    setLoading(true)
    try {
      const res = await fetch('/api/stripe/checkout', { method: 'POST' })
      if (res.ok) {
        const data = await res.json() as { url?: string }
        if (data.url) window.location.href = data.url
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your subscription and billing</p>
      </div>

      {/* Current plan */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Current Plan</h2>
          <span className="text-xs px-2 py-1 bg-slate-700 text-slate-300 rounded-full font-medium">Free</span>
        </div>
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            Up to 3 providers
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            30-day cost history
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            Email alerts
          </div>
        </div>
      </div>

      {/* Upgrade */}
      <div className="bg-gradient-to-br from-emerald-950/50 to-slate-900 border border-emerald-500/20 rounded-xl p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-emerald-400" />
              <h2 className="text-white font-semibold">Upgrade to Pro</h2>
            </div>
            <p className="text-slate-400 text-sm">Unlock full monitoring power</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-white">$9</span>
            <span className="text-slate-400 text-sm">/mo</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
          {PRO_FEATURES.map((f) => (
            <div key={f} className="flex items-center gap-2 text-slate-300 text-sm">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              {f}
            </div>
          ))}
        </div>

        <button
          onClick={() => void handleUpgrade()}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors"
        >
          {loading ? (
            <><RefreshCw className="w-4 h-4 animate-spin" /> Redirecting…</>
          ) : (
            <><CreditCard className="w-4 h-4" /> Upgrade to Pro — $9/mo</>
          )}
        </button>
      </div>
    </div>
  )
}
