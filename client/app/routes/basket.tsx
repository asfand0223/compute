import { Link } from "react-router";
import { useBasket } from "~/context/BasketContext";
import { total } from "~/lib/basket";

const formatPrice = (price: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(price);

export default function Basket() {
	const { basket, remove, updateQuantity } = useBasket();

	if (basket.items.length === 0) {
		return (
			<main className="mx-auto max-w-3xl px-4 py-8">
				<h1 className="mb-4 text-3xl font-bold">Basket</h1>
				<p className="mb-4">Your basket is empty.</p>
				<Link to="/products" className="underline">
					Browse products
				</Link>
			</main>
		);
	}

	return (
		<main className="mx-auto max-w-3xl px-4 py-8">
			<h1 className="mb-6 text-3xl font-bold">Basket</h1>

			<ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white text-gray-900">
				{basket.items.map((item) => (
					<li key={item.productId} className="flex items-center justify-between gap-4 p-4">
						<div className="flex-1">
							<p className="font-medium">{item.name}</p>
							<p className="text-sm text-gray-600">{formatPrice(item.price)} each</p>
						</div>

						<div className="flex items-center gap-2">
							<button
								type="button"
								aria-label={`Decrease ${item.name}`}
								onClick={() => updateQuantity(item.productId, item.quantity - 1)}
								className="h-8 w-8 rounded border border-gray-300"
							>
								−
							</button>
							<span className="w-6 text-center">{item.quantity}</span>
							<button
								type="button"
								aria-label={`Increase ${item.name}`}
								onClick={() => updateQuantity(item.productId, item.quantity + 1)}
								className="h-8 w-8 rounded border border-gray-300"
							>
								+
							</button>
						</div>

						<p className="w-24 text-right font-semibold">
							{formatPrice(item.price * item.quantity)}
						</p>

						<button
							type="button"
							onClick={() => remove(item.productId)}
							className="text-sm text-red-700 hover:underline"
						>
							Remove
						</button>
					</li>
				))}
			</ul>

			<div className="mt-6 flex items-center justify-between">
				<p className="text-xl font-bold">Total: {formatPrice(total(basket))}</p>
				<Link
					to="/checkout"
					className="rounded-md bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-700"
				>
					Checkout
				</Link>
			</div>
		</main>
	);
}
