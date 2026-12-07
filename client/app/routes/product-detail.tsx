import { Link } from "react-router";
import type { Route } from "./+types/product-detail";
import { useBasket } from "~/context/BasketContext";
import { formatPrice } from "~/lib/format";
import { getProduct } from "~/lib/productsApi";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
	const product = await getProduct(Number(params.id));
	return { product };
}

export default function ProductDetail({ loaderData }: Route.ComponentProps) {
	const { product } = loaderData;
	const { add } = useBasket();

	if (!product) {
		return (
			<main className="mx-auto max-w-4xl px-4 py-8">
				<h1 className="mb-4 text-3xl font-bold">Product not found</h1>
				<Link to="/products" className="underline">Back to products</Link>
			</main>
		);
	}

	return (
		<main className="mx-auto max-w-4xl px-4 py-8">
			<Link to="/products" className="mb-6 inline-block text-sm underline">← Back to products</Link>

			<div className="grid gap-8 md:grid-cols-2">
				{product.imageUrl ? (
					<img src={product.imageUrl} alt={product.name} className="w-full rounded-lg object-cover" />
				) : (
					<div className="aspect-[4/3] w-full rounded-lg bg-gray-100" />
				)}

				<div className="flex flex-col gap-4">
					<h1 className="text-3xl font-bold">{product.name}</h1>
					<p className="text-gray-600">{product.description}</p>
					<p className="text-2xl font-bold">{formatPrice(product.price)}</p>
					<p className={product.inStock ? "text-green-700" : "text-red-700"}>
						{product.inStock ? "In stock" : "Out of stock"}
					</p>

					<button
						type="button"
						disabled={!product.inStock}
						onClick={() => add({ productId: product.id, name: product.name, price: product.price })}
						className="rounded-md bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-300"
					>
						{product.inStock ? "Add to basket" : "Out of stock"}
					</button>
				</div>
			</div>
		</main>
	);
}
