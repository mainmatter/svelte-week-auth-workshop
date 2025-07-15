import { db } from '$lib/server/db/index.js';
import { user } from '$lib/server/db/schema.js';
import { eq } from 'drizzle-orm';

export async function load({ cookies }) {
	const user_id = cookies.get('user');
	if (user_id) {
		const [profile] = await db.select().from(user).where(eq(user.id, +user_id)).execute();
		if (profile) {
			return { user: profile };
		}
	}
}
