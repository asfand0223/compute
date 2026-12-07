import { Link } from "react-router";
import { useBasket } from "~/context/BasketContext";
import { itemCount } from "~/lib/basket";

export function Header() {
	const { basket } = useBasket();
	const count = itemCount(basket);

	return (
		<header className="border-b border-gray-200 bg-white text-gray-900">
			<div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
				<Link to="/products" className="text-xl font-bold">
					Compute
				</Link>
				<Link to="/basket" className="text-sm font-medium">
					Basket ({count})
				</Link>
			</div>
		</header>
	);
}
