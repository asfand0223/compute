const STORAGE_KEY = "checkoutKey";

export function getCheckoutKey(): string {
	try {
		const existing = sessionStorage.getItem(STORAGE_KEY);
		if (existing) return existing;

		const key = crypto.randomUUID();
		sessionStorage.setItem(STORAGE_KEY, key);
		return key;
	} catch {
		return crypto.randomUUID();
	}
}

export function clearCheckoutKey() {
	try {
		sessionStorage.removeItem(STORAGE_KEY);
	} catch {
		// storage unavailable, nothing to clear
	}
}
