'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, Copy, Eye, EyeOff, Plus, RefreshCw, Trash2, X, Zap } from 'lucide-react'

interface ProviderCredential {
  id: string
  provider: string
  maskedKey: string
  status: 'active' | 'error' | 'syncing'
  lastSyncedAt: string | null
  createdAt: string
}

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

interface AddProviderModalProps {
  onClose: () => void
  onCreated: () => void
}

function AddProviderModal({ onClose, onCreated }: AddProviderModalProps) {
  const [provider, setProvider] = useState('openai')
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (!apiKey.trim()) {
      setError('API key is required')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, apiKey }),
      })
      if (!res.ok) {
        const data = await res.json() as { error?: string }
        throw new Error(data.error ?? 'Failed to add provider')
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
          <h2 className="text-white font-semibold text-lg">Connect Provider</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
            >
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic</option>
              <option value="gemini">Gemini</option>
              <option value="cohere">Cohere</option>
              <option value="mistral">Mistral</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-1.5">API Key</label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 pr-10 py-2.5 text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-600"
                required
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-slate-600 text-xs mt-1.5">Your key is encrypted at rest and never stored in plain text.</p>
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
              {saving ? 'Connecting…' : 'Connect'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ProvidersPage() {
  const [providers, setProviders] = useState<ProviderCredential[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/providers')
      if (res.ok) {
        const data = await res.json() as ProviderCredential[]
        setProviders(data)
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function deleteProvider(id: string) {
    try {
      await fetch(`/api/providers/${id}`, { method: 'DELETE' })
      void load()
    } catch {
      // ignore
    }
  }

  function copyMaskedKey(key: string, id: string) {
    void navigator.clipboard.writeText(key)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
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
        <AddProviderModal onClose={() => setShowModal(false)} onCreated={() => void load()} />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Providers</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your AI provider API keys</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Provider
        </button>
      </div>

      {providers.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <Zap className="w-6 h-6 text-emerald-400" />
          </div>
          <h3 className="text-white font-semibold mb-2">No providers connected</h3>
          <p className="text-slate-400 text-sm mb-4">Connect your first provider to start tracking AI costs.</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Connect Provider
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {providers.map((p) => {
            const color = PROVIDER_COLORS[p.provider] ?? '#6b7280'
            const label = PROVIDER_LABELS[p.provider] ?? p.provider
            return (
              <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                      style={{ background: `${color}20`, border: `1px solid ${color}30` }}
                    >
                      <span style={{ color }}>{label.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{label}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          p.status === 'active' ? 'bg-emerald-500' :
                          p.status === 'error' ? 'bg-red-500' : 'bg-amber-500'
                        }`} />
                        <span className="text-slate-500 text-xs capitalize">{p.status}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => void deleteProvider(p.id)}
                    className="text-slate-600 hover:text-red-400 transition-colors"
                    title="Remove provider"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <code className="flex-1 bg-slate-800 rounded-lg px-3 py-2 text-slate-400 text-xs font-mono truncate">
                    {p.maskedKey}
                  </code>
                  <button
                    onClick={() => copyMaskedKey(p.maskedKey, p.id)}
                    className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
                    title="Copy masked key"
                  >
                    {copied === p.id ? (
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {p.lastSyncedAt && (
                  <p className="text-slate-600 text-xs mt-2">
                    Last synced {new Date(p.lastSyncedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
