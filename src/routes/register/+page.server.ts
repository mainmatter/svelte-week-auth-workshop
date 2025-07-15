import { db } from '$lib/server/db/index.js';
import { user } from '$lib/server/db/schema';
import { fail, isRedirect, redirect } from '@sveltejs/kit';

export const actions = {
	register: async ({ request }) => {
		const form_data = await request.formData();
		const username = form_data.get('username')?.toString();
		const password = form_data.get('password')?.toString();

		if (!username || !password) {
			return fail(400, { error: 'Username and password are required.' });
		}

		try {
			await db
				.insert(user)
				.values({
					id: crypto.randomUUID(),
					password,
					username
				})
				.execute();
			redirect(303, '/login');
		} catch (error) {
			if (isRedirect(error)) {
				throw error;
			}
			return fail(500, { error: 'Failed to register user.' });
		}
	}
};
