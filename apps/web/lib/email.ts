import { Resend } from 'resend'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY ?? 'placeholder')
}
const FROM = 'CostGuardAI <alerts@costguardai.com>'
const DASHBOARD_URL = process.env.NEXTAUTH_URL ?? 'https://costguardai.threestack.io'

export async function sendBudgetAlert({
  to,
  workspaceName,
  provider,
  currentSpend,
  limitUsd,
  pct,
}: {
  to: string
  workspaceName: string
  provider?: string | null
  currentSpend: number
  limitUsd: number
  pct: number
}): Promise<void> {
  const providerLabel = provider ? ` (${provider})` : ''
  const subject = `CostGuardAI: Budget alert — ${pct}% of limit used${providerLabel}`

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; margin: 0; padding: 20px; }
        .container { max-width: 560px; margin: 0 auto; background: #1e293b; border-radius: 16px; padding: 32px; border: 1px solid #334155; }
        .badge { display: inline-block; background: #f59e0b; color: #000; font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 9999px; margin-bottom: 16px; }
        h2 { color: #f1f5f9; margin: 0 0 16px; font-size: 22px; }
        .stat { background: #0f172a; border-radius: 10px; padding: 16px; margin: 16px 0; }
        .stat-label { color: #94a3b8; font-size: 13px; margin-bottom: 4px; }
        .stat-value { color: #10b981; font-size: 24px; font-weight: 700; }
        .bar { background: #334155; border-radius: 9999px; height: 8px; margin: 12px 0; overflow: hidden; }
        .bar-fill { background: #f59e0b; height: 8px; border-radius: 9999px; width: ${Math.min(pct, 100)}%; }
        .btn { display: block; background: #10b981; color: #fff; text-decoration: none; padding: 14px 24px; border-radius: 10px; text-align: center; font-weight: 600; margin-top: 24px; }
        p { color: #94a3b8; line-height: 1.6; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="badge">⚠️ Budget Alert</div>
        <h2>Budget threshold reached${providerLabel}</h2>
        <p>Your workspace <strong style="color:#f1f5f9">${workspaceName}</strong> has reached ${pct}% of its${provider ? ` ${provider}` : ''} budget limit.</p>
        <div class="stat">
          <div class="stat-label">Current spend</div>
          <div class="stat-value">$${currentSpend.toFixed(2)}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Budget limit</div>
          <div class="stat-value" style="color:#f1f5f9">$${limitUsd.toFixed(2)}</div>
        </div>
        <div class="bar"><div class="bar-fill"></div></div>
        <p>${pct}% of budget used</p>
        <a href="${DASHBOARD_URL}/dashboard" class="btn">View Dashboard →</a>
        <p style="font-size:12px;margin-top:20px">You're receiving this because you enabled budget alerts in CostGuardAI.</p>
      </div>
    </body>
    </html>
  `

  await getResend().emails.send({ from: FROM, to, subject, html })
}

export async function sendAnomalyAlert({
  to,
  workspaceName,
  todaySpend,
  avgSpend,
}: {
  to: string
  workspaceName: string
  todaySpend: number
  avgSpend: number
}): Promise<void> {
  const multiplier = avgSpend > 0 ? (todaySpend / avgSpend).toFixed(1) : '∞'
  const subject = `CostGuardAI: Unusual AI spend detected — ${multiplier}x above average`

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; margin: 0; padding: 20px; }
        .container { max-width: 560px; margin: 0 auto; background: #1e293b; border-radius: 16px; padding: 32px; border: 1px solid #334155; }
        .badge { display: inline-block; background: #ef4444; color: #fff; font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 9999px; margin-bottom: 16px; }
        h2 { color: #f1f5f9; margin: 0 0 16px; font-size: 22px; }
        .stat { background: #0f172a; border-radius: 10px; padding: 16px; margin: 16px 0; }
        .stat-label { color: #94a3b8; font-size: 13px; margin-bottom: 4px; }
        .stat-value { color: #ef4444; font-size: 24px; font-weight: 700; }
        .stat-value-normal { color: #10b981; font-size: 24px; font-weight: 700; }
        .btn { display: block; background: #10b981; color: #fff; text-decoration: none; padding: 14px 24px; border-radius: 10px; text-align: center; font-weight: 600; margin-top: 24px; }
        p { color: #94a3b8; line-height: 1.6; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="badge">🔴 Anomaly Detected</div>
        <h2>Unusual AI spend spike detected</h2>
        <p>Your workspace <strong style="color:#f1f5f9">${workspaceName}</strong> has unusually high AI costs today — <strong style="color:#ef4444">${multiplier}x</strong> above the 7-day average.</p>
        <div class="stat">
          <div class="stat-label">Today's spend</div>
          <div class="stat-value">$${todaySpend.toFixed(2)}</div>
        </div>
        <div class="stat">
          <div class="stat-label">7-day daily average</div>
          <div class="stat-value-normal">$${avgSpend.toFixed(2)}</div>
        </div>
        <p>This could indicate a runaway agent, unexpected traffic spike, or misconfigured API usage. Please review your dashboard.</p>
        <a href="${DASHBOARD_URL}/dashboard" class="btn">Investigate Now →</a>
        <p style="font-size:12px;margin-top:20px">You're receiving this because anomaly detection is enabled for your workspace.</p>
      </div>
    </body>
    </html>
  `

  await getResend().emails.send({ from: FROM, to, subject, html })
}
