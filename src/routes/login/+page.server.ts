import { db } from '$lib/server/db';
import { sessions, user } from '$lib/server/db/schema';
import { equal, sha_256 } from '$lib/utils.js';
import { fail, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';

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
			if (!equal(new Uint8Array(user_record.password), new Uint8Array(hashed_password))) {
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

			cookies.set('user', inserted.id.toString() + '.' + secret, {
				path: '/'
			});
		} catch (e) {
			console.log(e);
			return fail(500, { error: 'Failed to log in.' });
		}
		redirect(303, '/');
	}
};
