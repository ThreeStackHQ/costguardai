import Link from 'next/link'

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: '📊' },
  { href: '/dashboard/accounts', label: 'Cloud Accounts', icon: '☁️' },
  { href: '/dashboard/costs', label: 'Cost Analysis', icon: '💰' },
  { href: '/dashboard/alerts', label: 'Alerts', icon: '🚨' },
  { href: '/dashboard/optimization', label: 'AI Optimization', icon: '🤖' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#020617] flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-950 flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-emerald-500 font-bold text-lg">⚡</span>
            <span className="text-slate-100 font-bold">CostGuardAI</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm font-bold">
              U
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-slate-300 text-sm font-medium truncate">User</p>
              <p className="text-slate-500 text-xs truncate">user@example.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8">
          <h1 className="text-slate-100 font-semibold">Dashboard</h1>
          <div className="flex items-center gap-4">
            <button className="text-slate-400 hover:text-slate-100 transition-colors text-sm">
              🔔
            </button>
            <Link href="/dashboard/accounts/connect" className="btn-primary text-xs px-4 py-2">
              + Connect Cloud
            </Link>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 p-8">{children}</div>
      </main>
    </div>
  )
}
