import { afterEach, describe, expect, test, vi } from "vitest";
import { createOrder, getOrder } from "./ordersApi";
import type { CreateOrderRequest } from "~/types/order";

const request: CreateOrderRequest = {
	idempotencyKey: "key-1",
	email: "test@example.com",
	fullName: "Test Customer",
	phone: null,
	addressLine1: "1 Test Street",
	addressLine2: null,
	city: "London",
	postcode: "SW1A 1AA",
	items: [{ productId: 1, quantity: 2 }],
};

const order = { reference: "ref-1", status: "pending", total: 100, items: [], createdAt: "" };

function mockFetch(status: number, body: unknown) {
	vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("createOrder", () => {
	test("returns the order on 201", async () => {
		mockFetch(201, order);

		expect(await createOrder(request)).toEqual({ ok: true, order });
	});

	test("returns the order on 200 (same idempotency key)", async () => {
		mockFetch(200, order);

		expect(await createOrder(request)).toEqual({ ok: true, order });
	});

	test("returns the server's message on 409", async () => {
		mockFetch(409, { detail: "Not enough stock for GPU" });

		expect(await createOrder(request)).toEqual({ ok: false, error: "Not enough stock for GPU" });
	});

	test("returns a fallback message on 400 without detail", async () => {
		mockFetch(400, {});

		const result = await createOrder(request);
		expect(result.ok).toBe(false);
	});

	test("returns a network error when fetch throws", async () => {
		vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

		expect(await createOrder(request)).toEqual({
			ok: false,
			error: "Couldn't reach the server. Please try again.",
		});
	});

	test("posts JSON to /api/orders", async () => {
		mockFetch(201, order);

		await createOrder(request);

		expect(fetch).toHaveBeenCalledWith("/api/orders", expect.objectContaining({ method: "POST" }));
	});
});

describe("getOrder", () => {
	test("returns the order on 200", async () => {
		mockFetch(200, order);

		expect(await getOrder("ref-1")).toEqual(order);
	});

	test("returns null on 404", async () => {
		mockFetch(404, {});

		expect(await getOrder("missing")).toBeNull();
	});

	test("throws on other errors", async () => {
		mockFetch(500, {});

		await expect(getOrder("ref-1")).rejects.toThrow();
	});

	test("requests the order by reference", async () => {
		mockFetch(200, order);

		await getOrder("ref-1");

		expect(fetch).toHaveBeenCalledWith("/api/orders/ref-1");
	});
});
