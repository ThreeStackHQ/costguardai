# CostGuardAI 🛡️

> AI-powered cloud cost monitoring for AWS, GCP & Azure. Get intelligent alerts, optimization recommendations, and multi-cloud cost visibility — all in one dashboard.

[![ThreeStack](https://img.shields.io/badge/by-ThreeStack-10b981)](https://threestack.io)
[![License](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

## Overview

CostGuardAI helps engineering teams and cloud engineers:

- 📊 **Unified cost dashboard** across AWS, GCP, and Azure
- 🚨 **Smart alerts** when costs spike or exceed thresholds
- 🤖 **AI optimization recommendations** to reduce waste
- 📈 **Trend analysis** with forecasting
- 💳 **Team-based billing** with workspace isolation

## Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 App Router |
| Database | PostgreSQL + Drizzle ORM |
| Auth | NextAuth.js v4 |
| Styling | Tailwind CSS + shadcn/ui |
| Payments | Stripe |
| Email | Resend |
| Monorepo | Turborepo + pnpm |

## Project Structure

```
costguardai/
├── apps/
│   └── web/              # Next.js 14 web app
├── packages/
│   ├── db/               # Drizzle ORM schema + client
│   └── config/           # Shared TS/ESLint/Prettier configs
└── turbo.json
```

## Getting Started

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env.local

# Start development
pnpm dev

# Build for production
pnpm build
```

## Environment Variables

See `.env.example` for all required variables.

## Deployment

Deployed at [costguardai.threestack.io](https://costguardai.threestack.io)

---

Built with ❤️ by [ThreeStack](https://threestack.io)
