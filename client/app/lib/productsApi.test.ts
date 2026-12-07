import { afterEach, describe, expect, test, vi } from "vitest";
import { getProduct, getProducts } from "./productsApi";

const product = {
	id: 1,
	name: "CPU",
	description: null,
	price: 239.99,
	imageUrl: null,
	inStock: true,
};

function mockFetch(status: number, body: unknown) {
	vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("getProducts", () => {
	test("returns the products", async () => {
		mockFetch(200, [product]);

		expect(await getProducts()).toEqual([product]);
	});

	test("throws on error", async () => {
		mockFetch(500, {});

		await expect(getProducts()).rejects.toThrow();
	});
});

describe("getProduct", () => {
	test("returns the product", async () => {
		mockFetch(200, product);

		expect(await getProduct(1)).toEqual(product);
	});

	test("returns null on 404", async () => {
		mockFetch(404, {});

		expect(await getProduct(999)).toBeNull();
	});

	test("throws on other errors", async () => {
		mockFetch(500, {});

		await expect(getProduct(1)).rejects.toThrow();
	});

	test("requests the product by id", async () => {
		mockFetch(200, product);

		await getProduct(1);

		expect(fetch).toHaveBeenCalledWith("/api/products/1");
	});
});
