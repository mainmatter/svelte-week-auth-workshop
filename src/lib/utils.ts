export function sha_256(str: string) {
	const encoder = new TextEncoder();
	const data = encoder.encode(str);
	return crypto.subtle.digest('SHA-256', data);
}
