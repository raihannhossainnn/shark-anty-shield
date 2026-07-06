import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const groups = sqliteTable('groups', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  color: text('color').notNull().default('#6366f1'),
  createdAt: text('created_at').notNull(),
});

export const proxies = sqliteTable('proxies', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  protocol: text('protocol').notNull(), // http, https, socks4, socks5
  host: text('host').notNull(),
  port: integer('port').notNull(),
  username: text('username'),
  password: text('password'),
  status: text('status').notNull().default('untested'),
  lastChecked: text('last_checked'),
});

export const profiles = sqliteTable('profiles', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  groupId: text('group_id').references(() => groups.id, { onDelete: 'set null' }),
  proxyId: text('proxy_id').references(() => proxies.id, { onDelete: 'set null' }),
  tags: text('tags').default(''),
  notes: text('notes').default(''),
  status: text('status').notNull().default('stopped'),
  fingerprint: text('fingerprint', { mode: 'json' }).notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  isDeleted: integer('is_deleted', { mode: 'boolean' }).notNull().default(false),
});

export const activityLogs = sqliteTable('activity_logs', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').references(() => profiles.id, { onDelete: 'cascade' }),
  action: text('action').notNull(),
  timestamp: text('timestamp').notNull(),
  details: text('details'),
});