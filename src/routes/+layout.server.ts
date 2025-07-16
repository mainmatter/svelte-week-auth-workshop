import { SIGN_KEY } from '$env/static/private';
import { db } from '$lib/server/db/index.js';
import { sessions, user } from '$lib/server/db/schema.js';
import { desc, eq } from 'drizzle-orm';
import { SignJWT } from 'jose';
import { decodeJwt, jwtVerify } from 'jose';

export async function load({ cookies }) {
	const session_id_cookie = cookies.get('user');
	if (session_id_cookie) {
		let session_id = '';
		try {
			const verified = await jwtVerify(session_id_cookie, new TextEncoder().encode(SIGN_KEY));
			if (verified) {
				return {
					user: {
						id: verified.payload.id,
						username: verified.payload.username
					}
				};
			}
		} catch {
			const decoded = await decodeJwt(session_id_cookie);
			session_id = decoded.session_id as string;
		}

		console.log('QUERYING THE DB');

		const [session] = await db
			.select()
			.from(sessions)
			.where(eq(sessions.id, session_id))
			.orderBy(desc(sessions.created_at))
			.limit(1)
			.execute();

		if (session) {
			const [profile] = await db.select().from(user).where(eq(user.id, session.user_id)).execute();
			if (profile) {
				const secret_bytes = new TextEncoder().encode(SIGN_KEY);

				const jwt = await new SignJWT({
					id: profile.id,
					username: profile.username,
					session_id: session.id.toString()
				})
					.setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
					.setSubject(profile.id)
					.setExpirationTime('10s')
					.sign(secret_bytes);

				cookies.set('user', jwt, {
					path: '/'
				});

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
