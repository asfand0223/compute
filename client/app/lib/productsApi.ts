import type { Product } from "~/types/product";

export async function getProducts(): Promise<Product[]> {
	const res = await fetch("/api/products");
	if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
	return res.json();
}

export async function getProduct(id: number): Promise<Product | null> {
	const res = await fetch(`/api/products/${id}`);

	if (res.status === 404) return null;
	if (!res.ok) throw new Error(`Failed to load product (${res.status})`);

	return res.json();
}
