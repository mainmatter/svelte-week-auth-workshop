import { db } from '$lib/server/db';
import { sessions, user } from '$lib/server/db/schema';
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
					.where(and(eq(user.username, username), eq(user.password, password)))
					.execute()) ?? [];

			if (!user_record) {
				return fail(401, { error: 'Invalid username or password.' });
			}

			const [inserted] = await db
				.insert(sessions)
				.values({
					user_id: user_record.id
				})
				.returning();

			cookies.set('user', inserted.id.toString(), {
				path: '/'
			});
		} catch (e) {
			console.log(e);
			return fail(500, { error: 'Failed to log in.' });
		}
		redirect(303, '/');
	}
};
