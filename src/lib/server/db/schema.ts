import { sql } from 'drizzle-orm';
import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';

export const user = sqliteTable('user', {
	id: integer('id').primaryKey(),
	username: text('username').notNull(),
	password: text('password').notNull()
});

export const sessions = sqliteTable('sessions', {
	id: integer('id').primaryKey(),
	user_id: integer('user_id').notNull(),
	created_at: text().default(sql`(CURRENT_TIMESTAMP)`)
});
