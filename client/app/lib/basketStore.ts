import type { Basket } from "~/types/basket";
import { emptyBasket } from "~/lib/basket";
import { clearCheckoutKey } from "~/lib/checkoutKey";

const STORAGE_KEY = "basket";
const listeners = new Set<() => void>();
let current: Basket | null = null;

function load(): Basket {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (!saved) return emptyBasket;
		const parsed = JSON.parse(saved);
		return Array.isArray(parsed?.items) ? parsed : emptyBasket;
	} catch {
		return emptyBasket;
	}
}

export function getSnapshot(): Basket {
	if (current === null) current = load();
	return current;
}

export function getServerSnapshot(): Basket {
	return emptyBasket;
}

export function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function update(updater: (basket: Basket) => Basket) {
	clearCheckoutKey();
	current = updater(getSnapshot());
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
	} catch {
		// storage full or blocked, so the basket just won't persist
	}
	listeners.forEach((listener) => listener());
}

export function resetForTests() {
	current = null;
	listeners.clear();
}
