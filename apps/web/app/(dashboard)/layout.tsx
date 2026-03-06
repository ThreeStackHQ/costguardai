import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import DashboardSidebar from '@/components/DashboardSidebar'
import { db, workspaces } from '@costguardai/db'
import { eq } from 'drizzle-orm'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    redirect('/login')
  }

  // Fetch workspace name
  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, session.user.workspaceId),
  })

  const workspaceName = workspace?.name ?? 'My Workspace'
  const userEmail = session.user.email ?? ''

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <DashboardSidebar workspaceName={workspaceName} userEmail={userEmail} />
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
