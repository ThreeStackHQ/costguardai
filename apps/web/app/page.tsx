import type { Metadata } from 'next'
import Link from 'next/link'
import {
  AlertTriangle,
  BarChart2,
  Bell,
  CheckCircle,
  DollarSign,
  LineChart,
  Shield,
  Users,
  XCircle,
  Zap,
} from 'lucide-react'

// ─── SEO ──────────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: 'CostGuardAI — Stop Bleeding Money on AI APIs',
  description:
    'Monitor, budget, and optimize your OpenAI, Anthropic, Gemini, Cohere, and Mistral spend in real time. Get alerts before costs spiral out of control.',
  keywords: 'AI cost monitoring, OpenAI cost tracker, Anthropic billing, LLM spend monitoring, AI API budget alerts',
  openGraph: {
    title: 'CostGuardAI — Stop Bleeding Money on AI APIs',
    description: 'Real-time AI API cost monitoring across 5 providers. Set budgets, detect anomalies, optimize spend.',
    type: 'website',
    url: 'https://costguardai.threestack.io',
    images: [
      {
        url: 'https://costguardai.threestack.io/og.png',
        width: 1200,
        height: 630,
        alt: 'CostGuardAI Dashboard',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CostGuardAI — Stop Bleeding Money on AI APIs',
    description: 'Real-time AI API cost monitoring. Set budgets, detect anomalies, optimize spend.',
    images: ['https://costguardai.threestack.io/og.png'],
  },
  metadataBase: new URL('https://costguardai.threestack.io'),
}

// ─── Structured data ──────────────────────────────────────────────────────────

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'CostGuardAI',
  applicationCategory: 'BusinessApplication',
  description: 'Real-time AI API cost monitoring and budget alerts for OpenAI, Anthropic, Gemini, Cohere, and Mistral.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  operatingSystem: 'Web',
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const PROVIDERS = [
  { name: 'OpenAI', color: '#10b981' },
  { name: 'Anthropic', color: '#8b5cf6' },
  { name: 'Gemini', color: '#3b82f6' },
  { name: 'Cohere', color: '#f59e0b' },
  { name: 'Mistral', color: '#ef4444' },
]

const FEATURES = [
  {
    icon: <BarChart2 className="w-5 h-5 text-emerald-400" />,
    title: 'Real-time Cost Tracking',
    desc: 'See exactly what each model costs — per token, per request, per day. No surprises at the end of the month.',
  },
  {
    icon: <AlertTriangle className="w-5 h-5 text-emerald-400" />,
    title: 'Anomaly Detection',
    desc: 'Our ML engine spots unusual spending spikes before they become disasters. Get alerted the moment something looks off.',
  },
  {
    icon: <Bell className="w-5 h-5 text-emerald-400" />,
    title: 'Budget Alerts',
    desc: 'Set monthly limits per provider or across all APIs. Get notified via email, Slack, or Discord at custom thresholds.',
  },
  {
    icon: <LineChart className="w-5 h-5 text-emerald-400" />,
    title: 'Provider Comparison',
    desc: 'Compare costs across OpenAI, Anthropic, Gemini, Cohere, and Mistral side by side. Find the most cost-effective model.',
  },
  {
    icon: <DollarSign className="w-5 h-5 text-emerald-400" />,
    title: 'Model Analytics',
    desc: 'Deep-dive into token usage, cost-per-model, input vs output ratios, and 90-day historical trends.',
  },
  {
    icon: <Users className="w-5 h-5 text-emerald-400" />,
    title: 'Team Workspaces',
    desc: 'Share cost visibility with your entire team. Multiple workspaces, role-based access, shared dashboards.',
  },
]

const STEPS = [
  {
    step: '01',
    title: 'Connect',
    desc: 'Paste your API keys — encrypted at rest and never stored in plain text. Takes 30 seconds.',
  },
  {
    step: '02',
    title: 'Monitor',
    desc: 'Costs sync automatically every hour. Watch dashboards update in real time as your team ships.',
  },
  {
    step: '03',
    title: 'Optimize',
    desc: 'Identify your most expensive models, set budgets, get alerts, and make data-driven decisions.',
  },
]

interface ComparisonRow {
  feature: string
  costguard: boolean
  manual: boolean
  langfuse: boolean
  cloudzero: boolean
}

const COMPARISON: ComparisonRow[] = [
  { feature: 'Real-time cost tracking', costguard: true, manual: false, langfuse: true, cloudzero: true },
  { feature: 'Anomaly detection', costguard: true, manual: false, langfuse: false, cloudzero: true },
  { feature: 'Budget alerts', costguard: true, manual: false, langfuse: false, cloudzero: true },
  { feature: 'Multi-provider support', costguard: true, manual: true, langfuse: true, cloudzero: true },
  { feature: 'Slack/Discord alerts', costguard: true, manual: false, langfuse: false, cloudzero: false },
  { feature: 'Free tier available', costguard: true, manual: true, langfuse: true, cloudzero: false },
  { feature: 'Model-level analytics', costguard: true, manual: false, langfuse: true, cloudzero: false },
  { feature: 'No DevOps required', costguard: true, manual: false, langfuse: false, cloudzero: false },
]

// ─── Nav ──────────────────────────────────────────────────────────────────────

function Nav() {
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-semibold">CostGuardAI</span>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <a href="#features" className="text-slate-400 hover:text-white text-sm transition-colors">Features</a>
          <a href="#how-it-works" className="text-slate-400 hover:text-white text-sm transition-colors">How it works</a>
          <a href="#pricing" className="text-slate-400 hover:text-white text-sm transition-colors">Pricing</a>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login" className="text-slate-400 hover:text-white text-sm transition-colors">
            Sign in
          </Link>
          <Link
            href="/login"
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Start Free
          </Link>
        </div>
      </div>
    </nav>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="min-h-screen bg-slate-950 text-white">
        <Nav />

        {/* ─── Hero ─────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden pt-20 pb-24 px-4 sm:px-6">
          {/* Glow */}
          <div className="absolute inset-0 flex items-start justify-center pointer-events-none">
            <div className="w-[600px] h-[400px] bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/3" />
          </div>

          <div className="relative max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-6">
              <Zap className="w-3 h-3" />
              Real-time monitoring across 5 AI providers
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Stop Bleeding Money
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
                on AI APIs
              </span>
            </h1>

            <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-8 leading-relaxed">
              CostGuardAI tracks every token across OpenAI, Anthropic, Gemini, Cohere, and Mistral.
              Set budgets, detect cost spikes, and optimize your AI spend — in minutes, not months.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
              <Link
                href="/login"
                className="w-full sm:w-auto px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-colors text-sm"
              >
                Start Free — No credit card
              </Link>
              <a
                href="#how-it-works"
                className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold rounded-xl transition-colors text-sm"
              >
                See How It Works
              </a>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-6">
              {PROVIDERS.map((p) => (
                <div key={p.name} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                  <span className="text-slate-400 text-sm font-medium">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Stats bar ────────────────────────────────────────────────── */}
        <section className="border-y border-slate-800 bg-slate-900/50 py-8 px-4">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: '5', label: 'AI Providers' },
              { value: '<1hr', label: 'Setup time' },
              { value: '99.9%', label: 'Uptime SLA' },
              { value: '$9/mo', label: 'Pro plan' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-bold text-emerald-400">{s.value}</p>
                <p className="text-slate-400 text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── How it works ─────────────────────────────────────────────── */}
        <section id="how-it-works" className="py-20 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-3">How It Works</h2>
              <p className="text-slate-400 max-w-xl mx-auto">
                Start monitoring your AI costs in under 5 minutes — no DevOps, no SDK, no code changes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((step) => (
                <div
                  key={step.step}
                  className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-emerald-500/30 transition-colors"
                >
                  <div className="text-4xl font-black text-emerald-500/20 mb-3">{step.step}</div>
                  <h3 className="text-white font-semibold text-lg mb-2">{step.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Features ─────────────────────────────────────────────────── */}
        <section id="features" className="py-20 px-4 sm:px-6 bg-slate-900/30">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-3">Everything You Need</h2>
              <p className="text-slate-400 max-w-xl mx-auto">
                Purpose-built for teams that build with AI and care about controlling spend.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-emerald-500/30 transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                    {f.icon}
                  </div>
                  <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Pricing ──────────────────────────────────────────────────── */}
        <section id="pricing" className="py-20 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-3">Simple, Honest Pricing</h2>
              <p className="text-slate-400">Start free. Upgrade when you&apos;re ready.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Free */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7">
                <div className="mb-5">
                  <p className="text-slate-400 text-sm font-medium mb-1">Free</p>
                  <p className="text-4xl font-bold text-white">$0<span className="text-slate-400 text-base font-normal">/mo</span></p>
                </div>
                <div className="space-y-2.5 mb-7">
                  {[
                    '3 providers',
                    '30-day history',
                    'Email alerts',
                    'Basic analytics',
                    '1 workspace',
                  ].map((f) => (
                    <div key={f} className="flex items-center gap-2 text-slate-300 text-sm">
                      <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>
                <Link
                  href="/login"
                  className="block w-full py-2.5 text-center bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl text-sm font-semibold transition-colors"
                >
                  Get Started Free
                </Link>
              </div>

              {/* Pro */}
              <div className="relative bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-500/30 rounded-2xl p-7">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full">
                    MOST POPULAR
                  </span>
                </div>
                <div className="mb-5">
                  <p className="text-slate-400 text-sm font-medium mb-1">Pro</p>
                  <p className="text-4xl font-bold text-white">$9<span className="text-slate-400 text-base font-normal">/mo</span></p>
                </div>
                <div className="space-y-2.5 mb-7">
                  {[
                    'Unlimited providers',
                    '1-year history',
                    'Slack & Discord alerts',
                    'Team workspaces',
                    'Full model analytics',
                    'CSV export',
                    'Priority support',
                  ].map((f) => (
                    <div key={f} className="flex items-center gap-2 text-slate-300 text-sm">
                      <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>
                <Link
                  href="/login"
                  className="block w-full py-2.5 text-center bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  Start Pro Trial
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Comparison table ─────────────────────────────────────────── */}
        <section className="py-16 px-4 sm:px-6 bg-slate-900/30">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-white mb-3">How We Compare</h2>
              <p className="text-slate-400">CostGuardAI vs the alternatives</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left px-5 py-4 text-slate-400 text-sm font-medium">Feature</th>
                      <th className="text-center px-4 py-4">
                        <span className="text-emerald-400 text-sm font-bold">CostGuardAI</span>
                      </th>
                      <th className="text-center px-4 py-4">
                        <span className="text-slate-400 text-sm">Manual Tracking</span>
                      </th>
                      <th className="text-center px-4 py-4">
                        <span className="text-slate-400 text-sm">LangFuse</span>
                      </th>
                      <th className="text-center px-4 py-4">
                        <span className="text-slate-400 text-sm">CloudZero</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON.map((row) => (
                      <tr key={row.feature} className="border-b border-slate-800/50">
                        <td className="px-5 py-3 text-slate-300 text-sm">{row.feature}</td>
                        <td className="px-4 py-3 text-center">
                          {row.costguard ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400 mx-auto" />
                          ) : (
                            <XCircle className="w-4 h-4 text-slate-600 mx-auto" />
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {row.manual ? (
                            <CheckCircle className="w-4 h-4 text-slate-500 mx-auto" />
                          ) : (
                            <XCircle className="w-4 h-4 text-slate-700 mx-auto" />
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {row.langfuse ? (
                            <CheckCircle className="w-4 h-4 text-slate-500 mx-auto" />
                          ) : (
                            <XCircle className="w-4 h-4 text-slate-700 mx-auto" />
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {row.cloudzero ? (
                            <CheckCircle className="w-4 h-4 text-slate-500 mx-auto" />
                          ) : (
                            <XCircle className="w-4 h-4 text-slate-700 mx-auto" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* ─── CTA ──────────────────────────────────────────────────────── */}
        <section className="py-24 px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-6">
              <Shield className="w-7 h-7 text-emerald-400" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Start monitoring in 2 minutes
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
              Join hundreds of teams that use CostGuardAI to keep their AI spend under control.
              Free forever, upgrade when you need it.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/login"
                className="w-full sm:w-auto px-8 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-colors"
              >
                Get Started Free
              </Link>
              <a
                href="#pricing"
                className="w-full sm:w-auto px-8 py-3.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold rounded-xl transition-colors"
              >
                View Pricing
              </a>
            </div>
          </div>
        </section>

        {/* ─── Footer ───────────────────────────────────────────────────── */}
        <footer className="border-t border-slate-800 py-8 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center">
                <Shield className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-slate-400 text-sm font-medium">CostGuardAI</span>
            </div>
            <p className="text-slate-600 text-xs">
              © {new Date().getFullYear()} ThreeStack. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-slate-600 text-xs">
              <a href="/privacy" className="hover:text-slate-400 transition-colors">Privacy</a>
              <a href="/terms" className="hover:text-slate-400 transition-colors">Terms</a>
              <a href="mailto:support@threestack.io" className="hover:text-slate-400 transition-colors">Support</a>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}
