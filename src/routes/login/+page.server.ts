import { SIGN_KEY } from '$env/static/private';
import { PUBLIC_GITHUB_CLIENT_ID } from '$env/static/public';
import { db } from '$lib/server/db';
import { sessions, user } from '$lib/server/db/schema';
import { equal, sha_256 } from '$lib/utils.js';
import { fail, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { SignJWT } from 'jose';
import { generate_state, generate_code_verifier, generate_code_challenge } from '$lib/oauth.js';

export async function load({ cookies }) {
	const state = generate_state();
	const code_verifier = generate_code_verifier();
	const code_challenge = await generate_code_challenge(code_verifier);

	cookies.set('oauth_state', state, {
		path: '/',
		httpOnly: true,
		secure: true,
		sameSite: 'lax',
		maxAge: 60 * 10 // 10 minutes
	});

	cookies.set('oauth_code_verifier', code_verifier, {
		path: '/',
		httpOnly: true,
		secure: true,
		sameSite: 'lax',
		maxAge: 60 * 10 // 10 minutes
	});

	const oauth_url = `https://github.com/login/oauth/authorize?scope=user:email&client_id=${PUBLIC_GITHUB_CLIENT_ID}&state=${state}&code_challenge=${code_challenge}&code_challenge_method=S256`;

	return {
		oauth_url
	};
}

export const actions = {
	login: async ({ request, cookies }) => {
		const form_data = await request.formData();
		const username = form_data.get('username')?.toString();
		const password = form_data.get('password')?.toString();

		if (!username || !password) {
			return fail(400, { error: 'Username and password are required.' });
		}

		try {
			const [user_record] =
				(await db
					.select()
					.from(user)
					.where(and(eq(user.username, username)))
					.execute()) ?? [];

			if (!user_record) {
				return fail(401, { error: 'Invalid username or password.' });
			}

			const hashed_password = await sha_256(password + user_record.salt);
			if (
				!user_record.password ||
				!equal(new Uint8Array(user_record.password), new Uint8Array(hashed_password))
			) {
				return fail(401, { error: 'Invalid username or password.' });
			}

			const secret = crypto.randomUUID();
			const hashed_secret = await sha_256(secret);

			const [inserted] = await db
				.insert(sessions)
				.values({
					id: crypto.randomUUID(),
					user_id: user_record.id,
					secret: hashed_secret
				})
				.returning();

			const secret_bytes = new TextEncoder().encode(SIGN_KEY);

			const jwt = await new SignJWT({
				id: user_record.id,
				username: user_record.username,
				session_id: inserted.id.toString()
			})
				.setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
				.setSubject(user_record.id)
				.setExpirationTime('10s')
				.sign(secret_bytes);

			cookies.set('user', jwt, {
				path: '/'
			});
		} catch (e) {
			console.log(e);
			return fail(500, { error: 'Failed to log in.' });
		}
		redirect(303, '/');
	}
};
