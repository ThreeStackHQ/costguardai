'use client'

import { useEffect, useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  Plug,
  RefreshCw,
  TrendingUp,
  Zap,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProviderBreakdown {
  provider: string
  costUsd: number
}

interface ModelBreakdown {
  provider: string
  model: string
  costUsd: number
}

interface SummaryData {
  totalUsd: number
  changePct: number | null
  byProvider: ProviderBreakdown[]
  byModel: ModelBreakdown[]
}

interface TimeseriesPoint {
  date: string
  openai?: number
  anthropic?: number
  gemini?: number
  cohere?: number
  mistral?: number
}

interface AlertEvent {
  id: string
  type: 'budget_threshold' | 'anomaly_spike'
  message: string
  spendUsd: string | null
  createdAt: string
  acknowledgedAt: string | null
}

interface ProviderCredential {
  id: string
  provider: string
  maskedKey: string
  status: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const PROVIDER_COLORS: Record<string, string> = {
  openai: '#10b981',
  anthropic: '#8b5cf6',
  gemini: '#3b82f6',
  cohere: '#f59e0b',
  mistral: '#ef4444',
}

const PROVIDER_LABELS: Record<string, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  gemini: 'Gemini',
  cohere: 'Cohere',
  mistral: 'Mistral',
}

function formatUsd(n: number): string {
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}k`
  if (n >= 0.01) return `$${n.toFixed(2)}`
  return `$${n.toFixed(4)}`
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────

interface KpiCardProps {
  title: string
  value: string
  change?: string | null
  changePositive?: boolean
  icon: React.ReactNode
  accent?: string
}

function KpiCard({ title, value, change, changePositive, icon, accent }: KpiCardProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">{title}</p>
          <p className={`text-2xl font-bold ${accent ?? 'text-white'}`}>{value}</p>
          {change && (
            <div className={`flex items-center gap-1 mt-1.5 text-xs font-medium ${changePositive ? 'text-emerald-400' : 'text-red-400'}`}>
              {changePositive ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
              {change}
            </div>
          )}
        </div>
        <div className="p-2 rounded-lg bg-slate-800">
          {icon}
        </div>
      </div>
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyProviders() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
        <Plug className="w-7 h-7 text-emerald-400" />
      </div>
      <h3 className="text-white font-semibold text-lg mb-2">No providers connected</h3>
      <p className="text-slate-400 text-sm max-w-xs mb-6">
        Connect your first AI provider API key to start tracking costs across OpenAI, Anthropic, Gemini, Cohere, and Mistral.
      </p>
      <a
        href="/providers"
        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors"
      >
        <Zap className="w-4 h-4" />
        Connect Provider
      </a>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [summary, setSummary] = useState<SummaryData | null>(null)
  const [timeseries, setTimeseries] = useState<TimeseriesPoint[]>([])
  const [alerts, setAlerts] = useState<AlertEvent[]>([])
  const [providers, setProviders] = useState<ProviderCredential[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [summaryRes, timeseriesRes, alertsRes, providersRes] = await Promise.all([
          fetch('/api/analytics/summary?period=30d'),
          fetch('/api/analytics/timeseries?period=30d'),
          fetch('/api/alerts'),
          fetch('/api/providers'),
        ])

        if (summaryRes.ok) {
          const data = await summaryRes.json() as SummaryData
          setSummary(data)
        }
        if (timeseriesRes.ok) {
          const data = await timeseriesRes.json() as TimeseriesPoint[]
          setTimeseries(data)
        }
        if (alertsRes.ok) {
          const data = await alertsRes.json() as AlertEvent[]
          setAlerts(data)
        }
        if (providersRes.ok) {
          const data = await providersRes.json() as ProviderCredential[]
          setProviders(data)
        }
      } catch {
        // API not available in this env — use empty state
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-6 h-6 text-emerald-500 animate-spin" />
      </div>
    )
  }

  if (providers.length === 0 && !loading) {
    return <EmptyProviders />
  }

  const totalUsd = summary?.totalUsd ?? 0
  const changePct = summary?.changePct ?? null
  const activeProviders = providers.filter((p) => p.status === 'active').length
  const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledgedAt).length
  const topModels = (summary?.byModel ?? []).slice(0, 5)
  const recentAlerts = alerts.slice(0, 3)

  const activeProviderKeys = Array.from(
    new Set((summary?.byProvider ?? []).map((p) => p.provider))
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Overview</h1>
        <p className="text-slate-400 text-sm mt-1">Your AI API cost summary for the last 30 days</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Total Cost This Month"
          value={formatUsd(totalUsd)}
          change={changePct !== null ? `${Math.abs(changePct).toFixed(1)}% vs last month` : undefined}
          changePositive={changePct !== null ? changePct <= 0 : undefined}
          icon={<DollarSign className="w-4 h-4 text-emerald-400" />}
          accent="text-emerald-400"
        />
        <KpiCard
          title="Cost vs Last Month"
          value={changePct !== null ? `${changePct > 0 ? '+' : ''}${changePct.toFixed(1)}%` : 'N/A'}
          icon={<TrendingUp className="w-4 h-4 text-blue-400" />}
        />
        <KpiCard
          title="Active Providers"
          value={String(activeProviders)}
          icon={<Zap className="w-4 h-4 text-amber-400" />}
        />
        <KpiCard
          title="Anomaly Alerts"
          value={String(unacknowledgedAlerts)}
          icon={<AlertTriangle className="w-4 h-4 text-red-400" />}
          accent={unacknowledgedAlerts > 0 ? 'text-red-400' : 'text-white'}
        />
      </div>

      {/* Area chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-white font-semibold mb-4">Cost Over Time (30 days)</h2>
        {timeseries.length === 0 ? (
          <div className="flex items-center justify-center h-48 text-slate-500 text-sm">
            No usage data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={timeseries} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                {activeProviderKeys.map((p) => (
                  <linearGradient key={p} id={`gradient-${p}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={PROVIDER_COLORS[p] ?? '#6b7280'} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={PROVIDER_COLORS[p] ?? '#6b7280'} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => `$${v.toFixed(2)}`}
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={55}
              />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                labelStyle={{ color: '#94a3b8', fontSize: 12 }}
                formatter={(value: unknown, name: string | undefined) => [
                  typeof value === 'number' ? `$${value.toFixed(4)}` : String(value),
                  name != null ? (PROVIDER_LABELS[name] ?? name) : '',
                ]}
              />
              <Legend
                formatter={(value: string) => (
                  <span style={{ color: '#94a3b8', fontSize: 12 }}>{PROVIDER_LABELS[value] ?? value}</span>
                )}
              />
              {activeProviderKeys.map((p) => (
                <Area
                  key={p}
                  type="monotone"
                  dataKey={p}
                  stroke={PROVIDER_COLORS[p] ?? '#6b7280'}
                  fill={`url(#gradient-${p})`}
                  strokeWidth={2}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top models */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Top 5 Models by Cost</h2>
          {topModels.length === 0 ? (
            <p className="text-slate-500 text-sm">No model data yet</p>
          ) : (
            <div className="space-y-2">
              {topModels.map((m, i) => {
                const pct = totalUsd > 0 ? (m.costUsd / totalUsd) * 100 : 0
                return (
                  <div key={`${m.provider}-${m.model}-${i}`} className="flex items-center gap-3">
                    <span className="text-slate-500 text-xs w-4">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-slate-200 text-xs font-medium truncate">{m.model}</span>
                        <span className="text-slate-400 text-xs ml-2 flex-shrink-0">{formatUsd(m.costUsd)}</span>
                      </div>
                      <div className="h-1.5 bg-slate-800 rounded-full">
                        <div
                          className="h-1.5 rounded-full"
                          style={{
                            width: `${pct}%`,
                            background: PROVIDER_COLORS[m.provider] ?? '#6b7280',
                          }}
                        />
                      </div>
                    </div>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded font-medium flex-shrink-0"
                      style={{
                        background: `${PROVIDER_COLORS[m.provider] ?? '#6b7280'}20`,
                        color: PROVIDER_COLORS[m.provider] ?? '#6b7280',
                      }}
                    >
                      {PROVIDER_LABELS[m.provider] ?? m.provider}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent alerts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Recent Alerts</h2>
            <a href="/budgets" className="text-emerald-400 text-xs hover:text-emerald-300 transition-colors">
              View all →
            </a>
          </div>
          {recentAlerts.length === 0 ? (
            <p className="text-slate-500 text-sm">No alerts yet — keep spending in check 🎉</p>
          ) : (
            <div className="space-y-3">
              {recentAlerts.map((alert) => (
                <div key={alert.id} className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                    alert.acknowledgedAt ? 'bg-slate-600' : 'bg-red-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-200 text-xs">{alert.message}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                        alert.type === 'anomaly_spike'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {alert.type === 'anomaly_spike' ? 'Spike' : 'Budget'}
                      </span>
                      {alert.spendUsd && (
                        <span className="text-slate-500 text-xs">${Number(alert.spendUsd).toFixed(2)} spent</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
