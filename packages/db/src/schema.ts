import { pgTable, uuid, text, timestamp, integer, numeric, boolean, unique, pgEnum } from 'drizzle-orm/pg-core'

export const providerEnum = pgEnum('provider', ['openai', 'anthropic', 'gemini', 'cohere', 'mistral'])
export const tierEnum = pgEnum('tier', ['free', 'pro', 'team'])
export const credStatusEnum = pgEnum('cred_status', ['active', 'error', 'syncing'])
export const alertTypeEnum = pgEnum('alert_type', ['budget_threshold', 'anomaly_spike'])

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name'),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const workspaces = pgTable('workspaces', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  ownerId: uuid('owner_id').notNull().references(() => users.id),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  tier: tierEnum('tier').default('free').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const providerCredentials = pgTable('provider_credentials', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  provider: providerEnum('provider').notNull(),
  encryptedKey: text('encrypted_key').notNull(),
  keyIv: text('key_iv').notNull(),
  keyTag: text('key_tag').notNull(),
  maskedKey: text('masked_key').notNull(),
  status: credStatusEnum('status').default('active').notNull(),
  lastSyncedAt: timestamp('last_synced_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const usageSnapshots = pgTable('usage_snapshots', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  credentialId: uuid('credential_id').notNull().references(() => providerCredentials.id, { onDelete: 'cascade' }),
  provider: providerEnum('provider').notNull(),
  model: text('model').notNull(),
  date: text('date').notNull(),
  tokensIn: integer('tokens_in').default(0).notNull(),
  tokensOut: integer('tokens_out').default(0).notNull(),
  costUsd: numeric('cost_usd', { precision: 12, scale: 6 }).default('0').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  uniqueSnap: unique().on(t.workspaceId, t.credentialId, t.model, t.date),
}))

export const budgets = pgTable('budgets', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  provider: providerEnum('provider'),
  limitUsd: numeric('limit_usd', { precision: 10, scale: 2 }).notNull(),
  alertAtPct: integer('alert_at_pct').default(80).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const alertEvents = pgTable('alert_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  budgetId: uuid('budget_id').references(() => budgets.id),
  type: alertTypeEnum('type').notNull(),
  message: text('message').notNull(),
  spendUsd: numeric('spend_usd', { precision: 10, scale: 2 }),
  limitUsd: numeric('limit_usd', { precision: 10, scale: 2 }),
  acknowledgedAt: timestamp('acknowledged_at'),
  emailSentAt: timestamp('email_sent_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id),
  stripeSubscriptionId: text('stripe_subscription_id').notNull().unique(),
  stripePriceId: text('stripe_price_id').notNull(),
  status: text('status').notNull(),
  currentPeriodEnd: timestamp('current_period_end').notNull(),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
