import { NextRequest, NextResponse } from 'next/server'
import { db, budgets, usageSnapshots, alertEvents, workspaces, users } from '@costguardai/db'
import { eq, and, gte, sql } from 'drizzle-orm'
import { Resend } from 'resend'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY ?? 'placeholder')
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const now = new Date()
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
  const today = now.toISOString().slice(0, 10)
  const sevenDaysAgo = new Date(now)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().slice(0, 10)

  let alertsCreated = 0

  const allBudgets = await db.query.budgets.findMany()

  for (const budget of allBudgets) {
    const spendConditions = [
      eq(usageSnapshots.workspaceId, budget.workspaceId),
      gte(usageSnapshots.date, monthStart),
      ...(budget.provider ? [eq(usageSnapshots.provider, budget.provider)] : []),
    ]

    const [spendResult] = await db
      .select({ total: sql<number>`coalesce(sum(${usageSnapshots.costUsd}), 0)` })
      .from(usageSnapshots)
      .where(and(...spendConditions))

    const currentSpend = Number(spendResult.total)
    const limitUsd = Number(budget.limitUsd)
    const threshold = (budget.alertAtPct / 100) * limitUsd

    if (currentSpend >= threshold) {
      const existingAlert = await db.query.alertEvents.findFirst({
        where: and(
          eq(alertEvents.budgetId, budget.id),
          eq(alertEvents.type, 'budget_threshold'),
          gte(alertEvents.createdAt, new Date(monthStart)),
        ),
      })

      if (!existingAlert) {
        const pct = Math.round((currentSpend / limitUsd) * 100)
        const message = `Budget threshold reached: $${currentSpend.toFixed(2)} of $${limitUsd.toFixed(2)} (${pct}%)${budget.provider ? ` for ${budget.provider}` : ''}`

        const [alert] = await db.insert(alertEvents).values({
          workspaceId: budget.workspaceId,
          budgetId: budget.id,
          type: 'budget_threshold',
          message,
          spendUsd: currentSpend.toFixed(2),
          limitUsd: limitUsd.toFixed(2),
        }).returning()

        await sendAlertEmail(budget.workspaceId, 'budget_threshold', message, currentSpend, limitUsd, pct, budget.provider, alert.id)
        alertsCreated++
      }
    }
  }

  // Anomaly detection: today's spend > 3x rolling 7-day average
  const allWorkspaces = await db.query.workspaces.findMany()

  for (const ws of allWorkspaces) {
    const [todaySpend] = await db
      .select({ total: sql<number>`coalesce(sum(${usageSnapshots.costUsd}), 0)` })
      .from(usageSnapshots)
      .where(and(eq(usageSnapshots.workspaceId, ws.id), eq(usageSnapshots.date, today)))

    const [avgSpend] = await db
      .select({ avg: sql<number>`coalesce(avg(daily_total), 0)` })
      .from(
        db.select({ daily_total: sql<number>`sum(${usageSnapshots.costUsd})` })
          .from(usageSnapshots)
          .where(and(
            eq(usageSnapshots.workspaceId, ws.id),
            gte(usageSnapshots.date, sevenDaysAgoStr),
            sql`${usageSnapshots.date} < ${today}`,
          ))
          .groupBy(usageSnapshots.date)
          .as('daily')
      )

    const todayTotal = Number(todaySpend.total)
    const dailyAvg = Number(avgSpend.avg)

    if (dailyAvg > 0 && todayTotal > dailyAvg * 3) {
      const existingAnomaly = await db.query.alertEvents.findFirst({
        where: and(
          eq(alertEvents.workspaceId, ws.id),
          eq(alertEvents.type, 'anomaly_spike'),
          gte(alertEvents.createdAt, new Date(today)),
        ),
      })

      if (!existingAnomaly) {
        const message = `Unusual AI spend detected: $${todayTotal.toFixed(2)} today vs $${dailyAvg.toFixed(2)} avg (7d)`

        const [alert] = await db.insert(alertEvents).values({
          workspaceId: ws.id,
          type: 'anomaly_spike',
          message,
          spendUsd: todayTotal.toFixed(2),
        }).returning()

        await sendAlertEmail(ws.id, 'anomaly_spike', message, todayTotal, undefined, undefined, undefined, alert.id)
        alertsCreated++
      }
    }
  }

  return NextResponse.json({ alertsCreated, date: today })
}

async function sendAlertEmail(
  workspaceId: string,
  type: 'budget_threshold' | 'anomaly_spike',
  message: string,
  currentSpend: number,
  limitUsd?: number,
  pct?: number,
  provider?: string | null,
  alertId?: string,
) {
  try {
    const ws = await db.query.workspaces.findFirst({ where: eq(workspaces.id, workspaceId) })
    if (!ws) return

    const owner = await db.query.users.findFirst({ where: eq(users.id, ws.ownerId) })
    if (!owner?.email) return

    const dashboardUrl = `${process.env.NEXTAUTH_URL}/dashboard`

    const subject = type === 'budget_threshold'
      ? `CostGuardAI Alert: Budget threshold reached`
      : `CostGuardAI Alert: Unusual AI spend detected`

    const html = type === 'budget_threshold'
      ? `
        <h2>Budget Threshold Alert</h2>
        <p><strong>Workspace:</strong> ${ws.name}</p>
        ${provider ? `<p><strong>Provider:</strong> ${provider}</p>` : ''}
        <p><strong>Current spend:</strong> $${currentSpend.toFixed(2)}</p>
        <p><strong>Budget limit:</strong> $${limitUsd?.toFixed(2)}</p>
        <p><strong>Usage:</strong> ${pct}%</p>
        <p><a href="${dashboardUrl}">View Dashboard</a></p>
      `
      : `
        <h2>Anomaly Spike Alert</h2>
        <p><strong>Workspace:</strong> ${ws.name}</p>
        <p>${message}</p>
        <p><a href="${dashboardUrl}">View Dashboard</a></p>
      `

    await getResend().emails.send({
      from: 'CostGuardAI <alerts@costguardai.com>',
      to: owner.email,
      subject,
      html,
    })

    if (alertId) {
      await db.update(alertEvents)
        .set({ emailSentAt: new Date() })
        .where(eq(alertEvents.id, alertId))
    }
  } catch (e) {
    console.error('Failed to send alert email:', e)
  }
}
