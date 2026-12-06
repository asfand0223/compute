import type { Product } from "~/types/product";

const formatPrice = (price: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(price);

type Props = {
	product: Product;
};

export function ProductCard({ product }: Props) {
	return (
		<li className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
			{product.imageUrl ? (
				<img src={product.imageUrl} alt={product.name} className="aspect-[4/3] w-full object-cover" />
			) : (
				<div className="aspect-[4/3] w-full bg-gray-100" />
			)}

			<div className="flex flex-1 flex-col gap-2 p-4">
				<h2 className="text-lg font-semibold text-gray-900">{product.name}</h2>
				<p className="flex-1 text-sm text-gray-600">{product.description}</p>

				<div className="flex items-center justify-between">
					<span className="text-xl font-bold text-gray-900">{formatPrice(product.price)}</span>
					<span className={product.inStock ? "text-sm text-green-700" : "text-sm text-red-700"}>
						{product.inStock ? "In stock" : "Out of stock"}
					</span>
				</div>
			</div>
		</li>
	);
}
