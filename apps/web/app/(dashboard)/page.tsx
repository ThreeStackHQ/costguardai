import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard',
}

const statCards = [
  {
    label: 'Total Spend (MTD)',
    value: '$12,847',
    change: '↓ 23%',
    changeColor: 'text-emerald-400',
    icon: '💰',
  },
  {
    label: 'Active Alerts',
    value: '3',
    change: '2 critical',
    changeColor: 'text-red-400',
    icon: '🚨',
  },
  {
    label: 'Potential Savings',
    value: '$2,340',
    change: 'AI detected',
    changeColor: 'text-emerald-400',
    icon: '🤖',
  },
  {
    label: 'Connected Accounts',
    value: '4',
    change: 'AWS, GCP, Azure',
    changeColor: 'text-slate-400',
    icon: '☁️',
  },
]

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Cloud Cost Overview</h2>
        <p className="text-slate-400 text-sm mt-1">March 2026 · All cloud accounts</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <p className="text-slate-400 text-xs font-medium">{stat.label}</p>
              <span className="text-lg">{stat.icon}</span>
            </div>
            <p className="text-2xl font-bold text-slate-100 mb-1">{stat.value}</p>
            <p className={`text-xs ${stat.changeColor}`}>{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Main content area */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Cost chart placeholder */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-100 font-semibold">Cost Trend</h3>
            <select className="text-xs text-slate-400 bg-transparent border border-slate-700 rounded px-2 py-1">
              <option>Last 30 days</option>
              <option>Last 90 days</option>
              <option>This year</option>
            </select>
          </div>
          <div className="h-48 flex items-end gap-1.5">
            {[55, 70, 45, 80, 65, 72, 48, 85, 60, 55, 75, 42, 68, 78, 50,
              65, 82, 45, 70, 55, 88, 62, 48, 75, 58, 82, 45, 70, 63, 77].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-emerald-500/20 border-t border-emerald-500/40 hover:bg-emerald-500/30 transition-colors cursor-pointer"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-slate-600">
            <span>Mar 1</span>
            <span>Mar 15</span>
            <span>Mar 30</span>
          </div>
        </div>

        {/* Top services */}
        <div className="card p-6">
          <h3 className="text-slate-100 font-semibold mb-4">Top Services by Cost</h3>
          <div className="space-y-3">
            {[
              { name: 'AWS EC2', amount: '$4,210', pct: 80 },
              { name: 'GCP BigQuery', amount: '$1,840', pct: 55 },
              { name: 'AWS RDS', amount: '$1,320', pct: 40 },
              { name: 'Azure Blob', amount: '$890', pct: 28 },
              { name: 'AWS Lambda', amount: '$540', pct: 18 },
            ].map((service) => (
              <div key={service.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{service.name}</span>
                  <span className="text-slate-400 font-mono">{service.amount}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${service.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg">🤖</span>
          <h3 className="text-slate-100 font-semibold">AI Optimization Recommendations</h3>
          <span className="ml-auto text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            3 new
          </span>
        </div>
        <div className="space-y-3">
          {[
            {
              title: 'Rightsize EC2 instances in us-east-1',
              savings: '$820/mo',
              severity: 'high',
              description: '4 instances are consistently under 20% CPU. Switch to t3.medium.',
            },
            {
              title: 'Enable S3 Intelligent-Tiering',
              savings: '$340/mo',
              severity: 'medium',
              description: '2.4TB of infrequently accessed data could be auto-tiered.',
            },
            {
              title: 'Delete 12 unattached EBS volumes',
              savings: '$180/mo',
              severity: 'low',
              description: 'These volumes have been unattached for >30 days.',
            },
          ].map((rec) => (
            <div
              key={rec.title}
              className="flex items-start gap-4 p-4 rounded-lg bg-slate-900 border border-slate-800 hover:border-emerald-500/30 transition-colors"
            >
              <div
                className={`h-2 w-2 rounded-full mt-1.5 flex-shrink-0 ${
                  rec.severity === 'high'
                    ? 'bg-red-400'
                    : rec.severity === 'medium'
                    ? 'bg-yellow-400'
                    : 'bg-slate-500'
                }`}
              />
              <div className="flex-1">
                <p className="text-slate-200 text-sm font-medium">{rec.title}</p>
                <p className="text-slate-500 text-xs mt-0.5">{rec.description}</p>
              </div>
              <div className="text-emerald-400 text-sm font-semibold flex-shrink-0">{rec.savings}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
