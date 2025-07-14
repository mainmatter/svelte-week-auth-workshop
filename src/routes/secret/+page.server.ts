export function load({ cookies }) {
	const user = cookies.get('user');
	const authenticated = user != null;
	return { authenticated };
}
