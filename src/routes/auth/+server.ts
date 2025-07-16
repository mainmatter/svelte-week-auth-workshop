import { GITHUB_CLIENT_SECRET, SIGN_KEY } from '$env/static/private';
import { PUBLIC_GITHUB_CLIENT_ID } from '$env/static/public';
import { error, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { sessions, user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { sha_256 } from '$lib/utils.js';
import { SignJWT } from 'jose';

export async function GET({ url, cookies }) {
	const code = url.searchParams.get('code');
	const state = url.searchParams.get('state');
	const stored_state = cookies.get('oauth_state');
	const code_verifier = cookies.get('oauth_code_verifier');

	if (!code || !state || !stored_state || !code_verifier) {
		error(400, 'Missing required OAuth parameters');
	}

	if (state !== stored_state) {
		error(400, 'Invalid state parameter');
	}

	cookies.delete('oauth_state', { path: '/' });
	cookies.delete('oauth_code_verifier', { path: '/' });

	const res = await fetch('https://github.com/login/oauth/access_token', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json'
		},
		body: JSON.stringify({
			client_id: PUBLIC_GITHUB_CLIENT_ID,
			client_secret: GITHUB_CLIENT_SECRET,
			code,
			code_verifier
		})
	});

	const token_response = await res.json();

	if (token_response.error) {
		throw error(400, `OAuth error: ${token_response.error_description || token_response.error}`);
	}

	const user_res = await fetch('https://api.github.com/user', {
		headers: {
			Authorization: `Bearer ${token_response.access_token}`,
			Accept: 'application/json'
		}
	});

	const github_user = await user_res.json();

	if (!github_user.id) {
		throw error(401, 'Failed to get user info from GitHub');
	}

	let user_record = await db
		.select()
		.from(user)
		.where(eq(user.github_id, github_user.id.toString()))
		.execute()
		.then((rows) => rows[0]);

	if (!user_record) {
		const [inserted_user] = await db
			.insert(user)
			.values({
				id: crypto.randomUUID(),
				username: github_user.login,
				github_id: github_user.id.toString()
			})
			.returning();
		user_record = inserted_user;
	}

	const secret = crypto.randomUUID();
	const hashed_secret = await sha_256(secret);

	const [inserted_session] = await db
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
		session_id: inserted_session.id.toString()
	})
		.setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
		.setSubject(user_record.id)
		.setExpirationTime('10s')
		.sign(secret_bytes);

	cookies.set('user', jwt, {
		path: '/'
	});

	redirect(303, '/');
}
