export const STRIPE_PRICES = {
  pro: process.env.STRIPE_PRO_PRICE_ID!,
  team: process.env.STRIPE_TEAM_PRICE_ID!,
}

export const TIER_LIMITS = {
  free:  { maxProviders: 1, historyDays: 30,  alerts: false },
  pro:   { maxProviders: 5, historyDays: 365, alerts: true  },
  team:  { maxProviders: -1, historyDays: 730, alerts: true  },
}
