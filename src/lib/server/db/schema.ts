import { sql } from 'drizzle-orm';
import { sqliteTable, text, blob } from 'drizzle-orm/sqlite-core';

export const user = sqliteTable('user', {
	id: text('id').primaryKey(),
	username: text('username').notNull(),
	password: blob({ mode: 'buffer' }).$type<ArrayBuffer>(),
	salt: text('salt'),
	github_id: text('github_id')
});

export const sessions = sqliteTable('sessions', {
	id: text('id').primaryKey(),
	secret: blob({ mode: 'buffer' }).notNull().$type<ArrayBuffer>(),
	user_id: text('user_id')
		.notNull()
		.references(() => user.id),
	created_at: text().default(sql`(CURRENT_TIMESTAMP)`)
});
