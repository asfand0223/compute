import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import type { Basket, BasketItem } from "~/types/basket";
import { addItem, emptyBasket, removeItem, setQuantity } from "~/lib/basket";
import { getServerSnapshot, getSnapshot, subscribe, update } from "~/lib/basketStore";

type BasketContextValue = {
	basket: Basket;
	add: (item: Omit<BasketItem, "quantity">, quantity?: number) => void;
	remove: (productId: number) => void;
	updateQuantity: (productId: number, quantity: number) => void;
	clear: () => void;
};

const BasketContext = createContext<BasketContextValue | null>(null);

export function BasketProvider({ children }: { children: ReactNode }) {
	const basket = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

	const value: BasketContextValue = {
		basket,
		add: (item, quantity) => update((b) => addItem(b, item, quantity)),
		remove: (productId) => update((b) => removeItem(b, productId)),
		updateQuantity: (productId, quantity) => update((b) => setQuantity(b, productId, quantity)),
		clear: () => update(() => emptyBasket),
	};

	return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}

export function useBasket() {
	const context = useContext(BasketContext);
	if (!context) throw new Error("useBasket must be used inside BasketProvider");
	return context;
}
