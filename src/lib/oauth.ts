import { sha_256 } from './utils.js';

export function generate_state(): string {
	return crypto.randomUUID();
}

export function generate_code_verifier(): string {
	const array = new Uint8Array(32);
	crypto.getRandomValues(array);
	return base64url_encode(array);
}

export async function generate_code_challenge(verifier: string): Promise<string> {
	const hashed = await sha_256(verifier);
	return base64url_encode(new Uint8Array(hashed));
}

function base64url_encode(buffer: Uint8Array): string {
	return btoa(String.fromCharCode(...buffer))
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=/g, '');
}