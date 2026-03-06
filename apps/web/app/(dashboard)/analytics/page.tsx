'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Download, RefreshCw } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ModelRow {
  provider: string
  model: string
  costUsd: number
  tokensIn?: number
  tokensOut?: number
}

interface SummaryData {
  totalUsd: number
  byProvider: Array<{ provider: string; costUsd: number }>
  byModel: ModelRow[]
}

interface TimeseriesPoint {
  date: string
  openai?: number
  anthropic?: number
  gemini?: number
  cohere?: number
  mistral?: number
}

// ─── Constants ────────────────────────────────────────────────────────────────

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

const ALL_PROVIDERS = ['openai', 'anthropic', 'gemini', 'cohere', 'mistral']
const PERIODS = ['7d', '30d', '90d'] as const
type Period = typeof PERIODS[number]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatUsd(n: number): string {
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}k`
  if (n >= 0.01) return `$${n.toFixed(2)}`
  return `$${n.toFixed(4)}`
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ─── CSV Export ───────────────────────────────────────────────────────────────

function exportCsv(rows: ModelRow[], totalUsd: number): void {
  const header = 'Model,Provider,Tokens In,Tokens Out,Cost (USD),% of Total\n'
  const lines = rows.map((r) => {
    const pct = totalUsd > 0 ? ((r.costUsd / totalUsd) * 100).toFixed(2) : '0.00'
    return `"${r.model}","${PROVIDER_LABELS[r.provider] ?? r.provider}",${r.tokensIn ?? 0},${r.tokensOut ?? 0},${r.costUsd.toFixed(6)},${pct}%`
  })
  const csv = header + lines.join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `costguardai-analytics-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>('30d')
  const [providerFilter, setProviderFilter] = useState<string>('all')
  const [summary, setSummary] = useState<SummaryData | null>(null)
  const [timeseries, setTimeseries] = useState<TimeseriesPoint[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [summaryRes, timeseriesRes] = await Promise.all([
        fetch(`/api/analytics/summary?period=${period}`),
        fetch(`/api/analytics/timeseries?period=${period}`),
      ])
      if (summaryRes.ok) {
        const data = await summaryRes.json() as SummaryData
        setSummary(data)
      }
      if (timeseriesRes.ok) {
        const data = await timeseriesRes.json() as TimeseriesPoint[]
        setTimeseries(data)
      }
    } catch {
      // API unavailable — keep previous or empty state
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    void load()
  }, [load])

  const allProviders = summary?.byProvider.map((p) => p.provider) ?? []
  const activeProviders = providerFilter === 'all' ? allProviders : [providerFilter]

  // Filter models
  const filteredModels: ModelRow[] = (summary?.byModel ?? [])
    .filter((m) => providerFilter === 'all' || m.provider === providerFilter)
    .slice(0, 10)

  // Bar chart data: top 10 models
  const barData = filteredModels.map((m) => ({
    name: m.model.length > 20 ? m.model.slice(0, 20) + '…' : m.model,
    cost: m.costUsd,
    provider: m.provider,
  }))

  // Pie chart data: provider distribution
  const pieData = (summary?.byProvider ?? [])
    .filter((p) => providerFilter === 'all' || p.provider === providerFilter)
    .map((p) => ({
      name: PROVIDER_LABELS[p.provider] ?? p.provider,
      value: p.costUsd,
      color: PROVIDER_COLORS[p.provider] ?? '#6b7280',
    }))

  const totalUsd = summary?.totalUsd ?? 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-slate-400 text-sm mt-1">Detailed cost breakdown by provider and model</p>
        </div>
        <button
          onClick={() => exportCsv(summary?.byModel ?? [], totalUsd)}
          className="inline-flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-sm rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        {/* Period */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 gap-1">
          {PERIODS.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                period === p
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Provider */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 gap-1">
          <button
            onClick={() => setProviderFilter('all')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              providerFilter === 'all'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All
          </button>
          {ALL_PROVIDERS.map((p) => (
            <button
              key={p}
              onClick={() => setProviderFilter(p)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                providerFilter === p
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {PROVIDER_LABELS[p]}
            </button>
          ))}
        </div>

        {loading && <RefreshCw className="w-4 h-4 text-emerald-500 animate-spin self-center" />}
      </div>

      {/* Line chart: cost over time */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-white font-semibold mb-4">Cost Over Time</h2>
        {timeseries.length === 0 ? (
          <div className="flex items-center justify-center h-52 text-slate-500 text-sm">
            No time series data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={timeseries} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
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
                labelFormatter={(label: unknown) => typeof label === 'string' ? formatDate(label) : String(label)}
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
              {activeProviders.map((p) => (
                <Line
                  key={p}
                  type="monotone"
                  dataKey={p}
                  stroke={PROVIDER_COLORS[p] ?? '#6b7280'}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bar + Donut row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart: top 10 models */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Cost by Model (Top 10)</h2>
          {barData.length === 0 ? (
            <div className="flex items-center justify-center h-52 text-slate-500 text-sm">No model data</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v: number) => `$${v.toFixed(2)}`}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={130}
                />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  formatter={(value: unknown) => [typeof value === 'number' ? `$${value.toFixed(6)}` : String(value), 'Cost']}
                />
                <Bar dataKey="cost" radius={[0, 4, 4, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PROVIDER_COLORS[entry.provider] ?? '#6b7280'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Donut: provider distribution */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Provider Distribution</h2>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-52 text-slate-500 text-sm">No data</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    formatter={(value: unknown) => [typeof value === 'number' ? formatUsd(value) : String(value), 'Cost']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.map((entry) => {
                  const pct = totalUsd > 0 ? ((entry.value / totalUsd) * 100).toFixed(1) : '0.0'
                  return (
                    <div key={entry.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: entry.color }} />
                        <span className="text-slate-300 text-xs">{entry.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 text-xs">{pct}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Data table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h2 className="text-white font-semibold">Model Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Model</th>
                <th className="text-left px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Provider</th>
                <th className="text-right px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Tokens In</th>
                <th className="text-right px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Tokens Out</th>
                <th className="text-right px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">Cost</th>
                <th className="text-right px-5 py-3 text-slate-400 text-xs font-medium uppercase tracking-wider">% Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredModels.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500 text-sm">
                    No model data available
                  </td>
                </tr>
              ) : (
                filteredModels.map((row, i) => {
                  const pct = totalUsd > 0 ? ((row.costUsd / totalUsd) * 100).toFixed(2) : '0.00'
                  return (
                    <tr
                      key={`${row.provider}-${row.model}-${i}`}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="px-5 py-3 text-slate-200 text-sm font-medium">{row.model}</td>
                      <td className="px-5 py-3">
                        <span
                          className="text-xs px-2 py-1 rounded-full font-medium"
                          style={{
                            background: `${PROVIDER_COLORS[row.provider] ?? '#6b7280'}20`,
                            color: PROVIDER_COLORS[row.provider] ?? '#6b7280',
                          }}
                        >
                          {PROVIDER_LABELS[row.provider] ?? row.provider}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-400 text-sm text-right">
                        {(row.tokensIn ?? 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-slate-400 text-sm text-right">
                        {(row.tokensOut ?? 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-slate-200 text-sm font-medium text-right">
                        {formatUsd(row.costUsd)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="w-12 h-1.5 bg-slate-800 rounded-full">
                            <div
                              className="h-1.5 rounded-full bg-emerald-500"
                              style={{ width: `${Math.min(100, parseFloat(pct))}%` }}
                            />
                          </div>
                          <span className="text-slate-400 text-xs w-10 text-right">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
