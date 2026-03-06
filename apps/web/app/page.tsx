import Link from 'next/link'

const features = [
  {
    icon: '🚨',
    title: 'Smart Cost Alerts',
    description:
      'Get notified instantly when your cloud spend spikes or exceeds your budget thresholds — via email, Slack, or webhooks.',
  },
  {
    icon: '🤖',
    title: 'AI Optimization',
    description:
      'Our AI analyzes your usage patterns and recommends specific actions to reduce waste — idle instances, oversized resources, and more.',
  },
  {
    icon: '☁️',
    title: 'Multi-Cloud Unified',
    description:
      'Connect AWS, Google Cloud, and Azure in one dashboard. See your total cloud spend across all providers at a glance.',
  },
  {
    icon: '📊',
    title: 'Cost Forecasting',
    description:
      'Predict next month\'s cloud bill with high accuracy using historical trends and ML-powered forecasting.',
  },
  {
    icon: '🏢',
    title: 'Team Workspaces',
    description:
      'Organize by team, project, or environment. Share dashboards, set per-team budgets, and track cost ownership.',
  },
  {
    icon: '🔒',
    title: 'Secure by Default',
    description:
      'Read-only access to your cloud billing APIs. Credentials are encrypted at rest. SOC 2 Type II compliant.',
  },
]

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'For individuals exploring cloud costs',
    features: ['1 cloud account', 'Basic dashboard', '5 alerts', '30-day history', 'Email support'],
    cta: 'Get Started Free',
    href: '/register',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$49',
    period: '/month',
    description: 'For teams serious about FinOps',
    features: [
      '10 cloud accounts',
      'AI optimization recommendations',
      'Unlimited alerts',
      '1-year history',
      'Slack + webhook notifications',
      'Cost forecasting',
      'Priority support',
    ],
    cta: 'Start Free Trial',
    href: '/register?plan=pro',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large engineering organizations',
    features: [
      'Unlimited cloud accounts',
      'Custom AI models',
      'SSO/SAML',
      'Dedicated support',
      'SLA guarantee',
      'Custom integrations',
      'On-premise option',
    ],
    cta: 'Contact Sales',
    href: 'mailto:sales@threestack.io',
    highlighted: false,
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#020617]">
      {/* Navigation */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <span className="text-emerald-500 text-xl font-bold">⚡</span>
            <span className="text-slate-100 font-bold text-lg">CostGuardAI</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-slate-400 hover:text-slate-100 text-sm transition-colors">
              Features
            </Link>
            <Link href="#pricing" className="text-slate-400 hover:text-slate-100 text-sm transition-colors">
              Pricing
            </Link>
            <Link href="/login" className="text-slate-400 hover:text-slate-100 text-sm transition-colors">
              Sign In
            </Link>
          </div>
          <Link
            href="/register"
            className="btn-primary text-xs px-4 py-2"
          >
            Start Free →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient pointer-events-none" />
        <div className="container py-32 text-center relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs text-emerald-400 mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            AI-Powered Cloud Cost Intelligence
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-slate-100 tracking-tight mb-6">
            Stop Overpaying
            <br />
            <span className="text-gradient">for Cloud</span>
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            CostGuardAI monitors your AWS, GCP, and Azure spend in real-time. Get AI-powered
            optimization recommendations and intelligent alerts before your bill explodes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-primary text-base px-8 py-4">
              Get Started Free →
            </Link>
            <Link href="#features" className="btn-secondary text-base px-8 py-4">
              See How It Works
            </Link>
          </div>

          <p className="mt-6 text-sm text-slate-500">
            No credit card required · Free forever plan · Setup in 5 minutes
          </p>

          {/* Mock dashboard preview */}
          <div className="mt-16 rounded-2xl border border-slate-700 bg-slate-900/80 p-1 shadow-2xl shadow-emerald-500/5 max-w-4xl mx-auto">
            <div className="rounded-xl bg-slate-950 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-slate-400 text-sm">Total Cloud Spend (MTD)</p>
                  <p className="text-3xl font-bold text-slate-100">$12,847</p>
                  <p className="text-emerald-400 text-sm mt-1">↓ 23% vs last month with AI optimization</p>
                </div>
                <div className="flex gap-3">
                  <div className="card p-3 text-center">
                    <p className="text-xs text-slate-500">AWS</p>
                    <p className="text-slate-100 font-semibold">$8,204</p>
                  </div>
                  <div className="card p-3 text-center">
                    <p className="text-xs text-slate-500">GCP</p>
                    <p className="text-slate-100 font-semibold">$3,102</p>
                  </div>
                  <div className="card p-3 text-center">
                    <p className="text-xs text-slate-500">Azure</p>
                    <p className="text-slate-100 font-semibold">$1,541</p>
                  </div>
                </div>
              </div>
              <div className="h-32 flex items-end gap-2">
                {[40, 55, 35, 70, 48, 62, 38, 75, 52, 44, 68, 30].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-emerald-500/20 border-t-2 border-emerald-500/50"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-600">
                <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span>
                <span>May</span><span>Jun</span><span>Jul</span><span>Aug</span>
                <span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 border-t border-slate-800">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-100 mb-4">
              Everything you need for <span className="text-gradient">cloud cost control</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              CostGuardAI gives your team full visibility and AI-powered control over cloud spending.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card p-6 hover:border-emerald-500/30 transition-colors">
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="text-slate-100 font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 border-t border-slate-800">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-100 mb-4">
              Simple, transparent <span className="text-gradient">pricing</span>
            </h2>
            <p className="text-slate-400 text-lg">
              Start free. Upgrade when your team needs more power.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`card p-8 flex flex-col ${
                  plan.highlighted
                    ? 'border-emerald-500/50 bg-emerald-500/5 ring-1 ring-emerald-500/30'
                    : ''
                }`}
              >
                {plan.highlighted && (
                  <div className="text-xs text-emerald-400 font-semibold mb-3 uppercase tracking-wider">
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="text-slate-100 font-bold text-xl mb-1">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-4xl font-bold text-slate-100">{plan.price}</span>
                    {plan.period && <span className="text-slate-400 text-sm">{plan.period}</span>}
                  </div>
                  <p className="text-slate-400 text-sm">{plan.description}</p>
                </div>
                <ul className="space-y-3 flex-1 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                      <span className="text-emerald-400 font-bold">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={plan.highlighted ? 'btn-primary text-center' : 'btn-secondary text-center'}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-emerald-500 font-bold">⚡ CostGuardAI</span>
            <span className="text-slate-600 text-sm">by ThreeStack</span>
          </div>
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} ThreeStack. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-slate-500">
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-slate-300 transition-colors">Terms</Link>
            <Link href="mailto:support@threestack.io" className="hover:text-slate-300 transition-colors">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
