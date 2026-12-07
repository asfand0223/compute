import { Link } from "react-router";
import type { Route } from "./+types/order-confirmation";
import { getOrder } from "~/lib/ordersApi";

const formatPrice = (price: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(price);

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
	const order = await getOrder(params.reference);
	return { order };
}

export default function OrderConfirmation({ loaderData }: Route.ComponentProps) {
	const { order } = loaderData;

	if (!order) {
		return (
			<main className="mx-auto max-w-3xl px-4 py-8">
				<h1 className="mb-4 text-3xl font-bold">Order not found</h1>
				<p className="mb-4">We couldn't find an order with that reference.</p>
				<Link to="/products" className="underline">Continue shopping</Link>
			</main>
		);
	}

	return (
		<main className="mx-auto max-w-3xl px-4 py-8">
			<h1 className="mb-2 text-3xl font-bold">Thanks for your order</h1>
			<p className="mb-6 text-sm text-gray-600">Reference: {order.reference}</p>

			<ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white text-gray-900">
				{order.items.map((item) => (
					<li key={item.productId} className="flex justify-between p-4">
						<span>{item.quantity} × {item.productName}</span>
						<span className="font-semibold">{formatPrice(item.lineTotal)}</span>
					</li>
				))}
			</ul>

			<p className="mt-6 text-xl font-bold">Total: {formatPrice(order.total)}</p>
			<p className="mt-2 text-sm text-gray-600">Status: {order.status}</p>

			<Link to="/products" className="mt-6 inline-block underline">Continue shopping</Link>
		</main>
	);
}
