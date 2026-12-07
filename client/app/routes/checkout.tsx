import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useBasket } from "~/context/BasketContext";
import { total } from "~/lib/basket";
import { getCheckoutKey } from "~/lib/checkoutKey";
import { createOrder } from "~/lib/ordersApi";

const formatPrice = (price: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(price);

const inputClass = "w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900";

export default function Checkout() {
	const { basket, clear } = useBasket();
	const navigate = useNavigate();
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	if (basket.items.length === 0) {
		return (
			<main className="mx-auto max-w-3xl px-4 py-8">
				<h1 className="mb-4 text-3xl font-bold">Checkout</h1>
				<p className="mb-4">Your basket is empty.</p>
				<Link to="/products" className="underline">Browse products</Link>
			</main>
		);
	}

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setSubmitting(true);
		setError(null);

		const form = new FormData(e.currentTarget);
		const optional = (name: string) => (form.get(name) as string) || null;

		const result = await createOrder({
			idempotencyKey: getCheckoutKey(),
			email: form.get("email") as string,
			fullName: form.get("fullName") as string,
			phone: optional("phone"),
			addressLine1: form.get("addressLine1") as string,
			addressLine2: optional("addressLine2"),
			city: form.get("city") as string,
			postcode: form.get("postcode") as string,
			items: basket.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
		});

		if (!result.ok) {
			setError(result.error);
			setSubmitting(false);
			return;
		}

		await navigate(`/orders/${result.order.reference}`);
		clear();
	}

	return (
		<main className="mx-auto max-w-3xl px-4 py-8">
			<h1 className="mb-6 text-3xl font-bold">Checkout</h1>

			<form onSubmit={handleSubmit} className="space-y-4">
				<label className="block">
					<span className="mb-1 block text-sm font-medium">Email</span>
					<input name="email" type="email" required className={inputClass} />
				</label>
				<label className="block">
					<span className="mb-1 block text-sm font-medium">Full name</span>
					<input name="fullName" required maxLength={200} className={inputClass} />
				</label>
				<label className="block">
					<span className="mb-1 block text-sm font-medium">Phone (optional)</span>
					<input name="phone" type="tel" className={inputClass} />
				</label>
				<label className="block">
					<span className="mb-1 block text-sm font-medium">Address line 1</span>
					<input name="addressLine1" required maxLength={200} className={inputClass} />
				</label>
				<label className="block">
					<span className="mb-1 block text-sm font-medium">Address line 2 (optional)</span>
					<input name="addressLine2" maxLength={200} className={inputClass} />
				</label>
				<div className="grid grid-cols-2 gap-4">
					<label className="block">
						<span className="mb-1 block text-sm font-medium">City</span>
						<input name="city" required maxLength={100} className={inputClass} />
					</label>
					<label className="block">
						<span className="mb-1 block text-sm font-medium">Postcode</span>
						<input name="postcode" required maxLength={20} className={inputClass} />
					</label>
				</div>

				{error && (
					<p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
						{error}
					</p>
				)}

				<div className="flex items-center justify-between pt-4">
					<p className="text-xl font-bold">Total: {formatPrice(total(basket))}</p>
					<button
						type="submit"
						disabled={submitting}
						className="rounded-md bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:bg-gray-400"
					>
						{submitting ? "Placing order…" : "Place order"}
					</button>
				</div>
			</form>
		</main>
	);
}
