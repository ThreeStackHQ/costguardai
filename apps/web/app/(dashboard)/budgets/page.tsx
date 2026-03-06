'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, Bell, CheckCircle, Plus, RefreshCw, Trash2, X } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Budget {
  id: string
  provider: string | null
  limitUsd: string
  alertAtPct: number
  createdAt: string
}

interface AlertEvent {
  id: string
  type: 'budget_threshold' | 'anomaly_spike'
  message: string
  spendUsd: string | null
  limitUsd: string | null
  acknowledgedAt: string | null
  createdAt: string
}

interface BudgetWithSpend extends Budget {
  spendUsd: number
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PROVIDER_LABELS: Record<string, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  gemini: 'Gemini',
  cohere: 'Cohere',
  mistral: 'Mistral',
}

const PROVIDER_COLORS: Record<string, string> = {
  openai: '#10b981',
  anthropic: '#8b5cf6',
  gemini: '#3b82f6',
  cohere: '#f59e0b',
  mistral: '#ef4444',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getProgressColor(pct: number): string {
  if (pct >= 90) return '#ef4444'
  if (pct >= 70) return '#f59e0b'
  return '#10b981'
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ─── Add Budget Modal ─────────────────────────────────────────────────────────

interface AddBudgetModalProps {
  onClose: () => void
  onCreated: () => void
}

function AddBudgetModal({ onClose, onCreated }: AddBudgetModalProps) {
  const [provider, setProvider] = useState<string>('')
  const [limitUsd, setLimitUsd] = useState<string>('')
  const [alertAtPct, setAlertAtPct] = useState<string>('80')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const limit = parseFloat(limitUsd)
    const pct = parseInt(alertAtPct, 10)
    if (isNaN(limit) || limit <= 0) {
      setError('Enter a valid limit amount')
      return
    }
    if (isNaN(pct) || pct < 10 || pct > 100) {
      setError('Alert threshold must be between 10 and 100')
      return
    }
    setSaving(true)
    try {
      const body: { provider?: string; limitUsd: number; alertAtPct: number } = {
        limitUsd: limit,
        alertAtPct: pct,
      }
      if (provider) body.provider = provider
      const res = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const data = await res.json() as { error?: string }
        throw new Error(data.error ?? 'Failed to create budget')
      }
      onCreated()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-lg">Add Budget</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {/* Provider */}
          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Providers</option>
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic</option>
              <option value="gemini">Gemini</option>
              <option value="cohere">Cohere</option>
              <option value="mistral">Mistral</option>
            </select>
          </div>

          {/* Limit */}
          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Monthly Limit (USD)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={limitUsd}
                onChange={(e) => setLimitUsd(e.target.value)}
                placeholder="100.00"
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg pl-7 pr-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                required
              />
            </div>
          </div>

          {/* Alert at % */}
          <div>
            <label className="block text-slate-400 text-sm mb-1.5">
              Alert at <span className="text-emerald-400">{alertAtPct}%</span> of limit
            </label>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={alertAtPct}
              onChange={(e) => setAlertAtPct(e.target.value)}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-slate-600 text-xs mt-1">
              <span>10%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              {saving ? 'Saving…' : 'Add Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<BudgetWithSpend[]>([])
  const [alerts, setAlerts] = useState<AlertEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [slackUrl, setSlackUrl] = useState('')
  const [discordUrl, setDiscordUrl] = useState('')
  const [savingChannels, setSavingChannels] = useState(false)

  async function load() {
    setLoading(true)
    try {
      // Fetch summary to get spend per provider
      const [budgetsRes, alertsRes, summaryRes] = await Promise.all([
        fetch('/api/budgets'),
        fetch('/api/alerts'),
        fetch('/api/analytics/summary?period=30d'),
      ])

      const spendByProvider: Record<string, number> = {}
      let totalSpend = 0
      if (summaryRes.ok) {
        const summaryData = await summaryRes.json() as {
          totalUsd: number
          byProvider: Array<{ provider: string; costUsd: number }>
        }
        totalSpend = summaryData.totalUsd
        for (const p of summaryData.byProvider) {
          spendByProvider[p.provider] = p.costUsd
        }
      }

      if (budgetsRes.ok) {
        const data = await budgetsRes.json() as Budget[]
        const withSpend: BudgetWithSpend[] = data.map((b) => ({
          ...b,
          spendUsd: b.provider ? (spendByProvider[b.provider] ?? 0) : totalSpend,
        }))
        setBudgets(withSpend)
      }
      if (alertsRes.ok) {
        const data = await alertsRes.json() as AlertEvent[]
        setAlerts(data)
      }
    } catch {
      // API unavailable
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function deleteBudget(id: string) {
    try {
      await fetch(`/api/budgets/${id}`, { method: 'DELETE' })
      void load()
    } catch {
      // ignore
    }
  }

  async function acknowledgeAlert(id: string) {
    try {
      await fetch(`/api/alerts/${id}/acknowledge`, { method: 'PATCH' })
      void load()
    } catch {
      // ignore
    }
  }

  function saveAlertChannels(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSavingChannels(true)
    // TODO: persist to backend
    setTimeout(() => setSavingChannels(false), 1000)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-6 h-6 text-emerald-500 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {showModal && (
        <AddBudgetModal onClose={() => setShowModal(false)} onCreated={() => void load()} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Budgets & Alerts</h1>
          <p className="text-slate-400 text-sm mt-1">Set spending limits and get notified when costs spike</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Budget
        </button>
      </div>

      {/* Budget cards */}
      {budgets.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <Bell className="w-6 h-6 text-emerald-400" />
          </div>
          <h3 className="text-white font-semibold mb-2">No budgets configured</h3>
          <p className="text-slate-400 text-sm mb-4">Create a budget to get alerts when your AI API spend approaches your limit.</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {budgets.map((budget) => {
            const limit = parseFloat(budget.limitUsd)
            const spend = budget.spendUsd
            const pct = limit > 0 ? Math.min(100, (spend / limit) * 100) : 0
            const barColor = getProgressColor(pct)
            const label = budget.provider ? (PROVIDER_LABELS[budget.provider] ?? budget.provider) : 'All Providers'
            const providerColor = budget.provider ? (PROVIDER_COLORS[budget.provider] ?? '#6b7280') : '#10b981'

            return (
              <div key={budget.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: providerColor }}
                      />
                      <span className="text-white font-semibold text-sm">{label}</span>
                    </div>
                    <p className="text-slate-400 text-xs">Alert at {budget.alertAtPct}% of limit</p>
                  </div>
                  <button
                    onClick={() => void deleteBudget(budget.id)}
                    className="text-slate-600 hover:text-red-400 transition-colors"
                    title="Delete budget"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mb-3">
                  <div className="flex items-end justify-between mb-1.5">
                    <span className="text-2xl font-bold text-white">${spend.toFixed(2)}</span>
                    <span className="text-slate-400 text-sm">/ ${limit.toFixed(2)}</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, background: barColor }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs font-medium" style={{ color: barColor }}>
                      {pct.toFixed(1)}% used
                    </span>
                    <span className="text-slate-500 text-xs">
                      ${(limit - spend).toFixed(2)} remaining
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Alert history */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-white font-semibold">Alert History</h2>
          <span className="text-slate-500 text-xs">{alerts.length} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Date</th>
                <th className="text-left px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Type</th>
                <th className="text-left px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Message</th>
                <th className="text-right px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Amount</th>
                <th className="text-center px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {alerts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500 text-sm">
                    No alerts yet 🎉
                  </td>
                </tr>
              ) : (
                alerts.map((alert) => (
                  <tr
                    key={alert.id}
                    className={`border-b border-slate-800/50 transition-colors ${
                      alert.acknowledgedAt ? 'opacity-60' : 'hover:bg-slate-800/30'
                    }`}
                  >
                    <td className="px-5 py-3 text-slate-400 text-xs whitespace-nowrap">
                      {formatDate(alert.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${
                        alert.type === 'anomaly_spike'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {alert.type === 'anomaly_spike' ? (
                          <><AlertTriangle className="w-3 h-3" /> Anomaly</>
                        ) : (
                          <><Bell className="w-3 h-3" /> Budget</>
                        )}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-300 text-sm max-w-xs">
                      <p className="truncate">{alert.message}</p>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {alert.spendUsd && (
                        <div>
                          <span className="text-slate-200 text-sm font-medium">${Number(alert.spendUsd).toFixed(2)}</span>
                          {alert.limitUsd && (
                            <span className="text-slate-500 text-xs block">/ ${Number(alert.limitUsd).toFixed(2)}</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-center">
                      {alert.acknowledgedAt ? (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          Acked
                        </span>
                      ) : (
                        <button
                          onClick={() => void acknowledgeAlert(alert.id)}
                          className="text-xs px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 rounded-lg transition-colors"
                        >
                          Acknowledge
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alert channels */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-white font-semibold mb-1">Alert Channels</h2>
        <p className="text-slate-400 text-sm mb-5">Configure where budget alerts and anomaly notifications are sent</p>

        <form onSubmit={(e) => saveAlertChannels(e)} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Email</label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                readOnly
                value="Configured via ALERT_EMAIL env var"
                className="flex-1 bg-slate-800 border border-slate-700 text-slate-500 rounded-lg px-3 py-2.5 text-sm cursor-not-allowed"
              />
              <span className="text-xs px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg">Active</span>
            </div>
          </div>

          {/* Slack */}
          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Slack Webhook URL</label>
            <input
              type="url"
              value={slackUrl}
              onChange={(e) => setSlackUrl(e.target.value)}
              placeholder="https://hooks.slack.com/services/..."
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-600"
            />
          </div>

          {/* Discord */}
          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Discord Webhook URL</label>
            <input
              type="url"
              value={discordUrl}
              onChange={(e) => setDiscordUrl(e.target.value)}
              placeholder="https://discord.com/api/webhooks/..."
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-600"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={savingChannels}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              {savingChannels && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              {savingChannels ? 'Saving…' : 'Save Channels'}
            </button>
            <p className="text-slate-500 text-xs">
              Pro plan required for Slack & Discord alerts
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
