import { db } from '$lib/server/db/index.js';
import { user, sessions } from '$lib/server/db/schema.js';
import { sha_256 } from '$lib/utils.js';
import { eq, desc } from 'drizzle-orm';

export async function load({ cookies }) {
	const session_id_cookie = cookies.get('user');
	if (session_id_cookie) {
		const [session_id, secret] = session_id_cookie.split('.');
		const [session] = await db
			.select()
			.from(sessions)
			.where(eq(sessions.id, session_id))
			.orderBy(desc(sessions.created_at))
			.limit(1)
			.execute();

		if (session) {
			const hashed = await sha_256(secret);
			if (!equal(new Uint8Array(session.secret), new Uint8Array(hashed))) {
				return;
			}

			const [profile] = await db.select().from(user).where(eq(user.id, session.user_id)).execute();
			if (profile) {
				return {
					user: {
						id: profile.id,
						username: profile.username
					}
				};
			}
		}
	}
}

function equal(a: Uint8Array, b: Uint8Array): boolean {
	if (a.byteLength !== b.byteLength) {
		return false;
	}
	let c = 0;
	for (let i = 0; i < a.byteLength; i++) {
		c |= a[i] ^ b[i];
	}
	return c === 0;
}
