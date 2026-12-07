import type { Route } from "./+types/products";
import type { Product } from "~/types/product";
import { ProductCard } from "~/components/ProductCard";
import { useBasket } from "../context/BasketContext";

export async function clientLoader() {
	const res = await fetch("/api/products");
	if (!res.ok) {
		throw new Response("Failed to load products", { status: res.status });
	}
	const products: Product[] = await res.json();
	return { products };
}

export default function Products({ loaderData }: Route.ComponentProps) {
	const { add } = useBasket();

	return (
		<main className="mx-auto max-w-6xl px-4 py-8">
			<h1 className="mb-6 text-3xl font-bold">Products</h1>
			<ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{loaderData.products.map((p) => (
					<ProductCard
						key={p.id}
						product={p}
						onAddToBasket={(product) =>
							add({ productId: product.id, name: product.name, price: product.price })
						}
					/>
				))}
			</ul>
		</main>
	);
}
