import type { Product } from "~/types/product";
import { formatPrice } from "~/lib/format";
import { Link } from "react-router";

type Props = {
  product: Product;
  onAddToBasket: (product: Product) => void;
};

export function ProductCard({ product, onAddToBasket }: Props) {
	return (
		<li className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
			<Link to={`/products/${product.id}`}>
				{product.imageUrl ? (
					<img src={product.imageUrl} alt={product.name} className="aspect-[4/3] w-full object-cover" />
				) : (
					<div className="aspect-[4/3] w-full bg-gray-100" />
				)}
			</Link>

			<div className="flex flex-1 flex-col gap-2 p-4">
				<h2 className="text-lg font-semibold text-gray-900">
					<Link to={`/products/${product.id}`} className="hover:underline">
						{product.name}
					</Link>
				</h2>
				<p className="flex-1 text-sm text-gray-600">{product.description}</p>
				<div className="flex items-center justify-between">
					<span className="text-xl font-bold text-gray-900">{formatPrice(product.price)}</span>
					<span className={product.inStock ? "text-sm text-green-700" : "text-sm text-red-700"}>
						{product.inStock ? "In stock" : "Out of stock"}
					</span>
				</div>
				<button
				  type="button"
				  disabled={!product.inStock}
				  onClick={() => onAddToBasket(product)}
				  className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-300"
				>
				  {product.inStock ? "Add to basket" : "Out of stock"}
				</button>
			</div>
		</li>
	);
}
