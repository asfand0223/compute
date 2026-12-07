import type { CreateOrderRequest, OrderResponse } from "~/types/order";

export type CreateOrderResult =
	| { ok: true; order: OrderResponse }
	| { ok: false; error: string };

export async function createOrder(request: CreateOrderRequest): Promise<CreateOrderResult> {
	let res: Response;

	try {
		res = await fetch("/api/orders", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(request),
		});
	} catch {
		return { ok: false, error: "Couldn't reach the server. Please try again." };
	}

	if (res.ok) {
		return { ok: true, order: await res.json() };
	}

	const problem = await res.json().catch(() => null);

	if (res.status === 409) {
		return { ok: false, error: problem?.detail ?? "Some items are out of stock." };
	}

	if (res.status === 400) {
		return { ok: false, error: problem?.detail ?? "Please check your details and try again." };
	}

	return { ok: false, error: "Something went wrong. Please try again." };
}

export async function getOrder(reference: string): Promise<OrderResponse | null> {
	const res = await fetch(`/api/orders/${reference}`);

	if (res.status === 404) return null;
	if (!res.ok) throw new Error(`Failed to load order (${res.status})`);

	return res.json();
}
