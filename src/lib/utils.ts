export function sha_256(str: string) {
	const encoder = new TextEncoder();
	const data = encoder.encode(str);
	return crypto.subtle.digest('SHA-256', data);
}

export function equal(a: Uint8Array, b: Uint8Array): boolean {
	if (a.byteLength !== b.byteLength) {
		return false;
	}
	let c = 0;
	for (let i = 0; i < a.byteLength; i++) {
		c |= a[i] ^ b[i];
	}
	return c === 0;
}
