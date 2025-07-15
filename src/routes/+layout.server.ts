import { db } from '$lib/server/db/index.js';
import { user, sessions } from '$lib/server/db/schema.js';
import { eq, desc } from 'drizzle-orm';

export async function load({ cookies }) {
	const session_id = cookies.get('user');
	if (session_id) {
		const [session] = await db
			.select()
			.from(sessions)
			.where(eq(sessions.id, +session_id))
			.orderBy(desc(sessions.created_at))
			.limit(1)
			.execute();

		if (session) {
			const [profile] = await db.select().from(user).where(eq(user.id, session.user_id)).execute();
			if (profile) {
				return { user: profile };
			}
		}
	}
}
