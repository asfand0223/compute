import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { ProductCard } from "./ProductCard";
import type { Product } from "~/types/product";
import { MemoryRouter } from "react-router";

const product: Product = {
	id: 1,
	name: "RTX 5070",
	description: "Graphics card",
	price: 529.99,
	imageUrl: "https://example.com/gpu.png",
	inStock: true,
};

const renderCard = (overrides: Partial<Product> = {}, onAddToBasket = vi.fn()) => {
	render(
		<MemoryRouter>
			<ul>
				<ProductCard product={{ ...product, ...overrides }} onAddToBasket={onAddToBasket} />
			</ul>
		</MemoryRouter>
	);
	return { onAddToBasket };
};

describe("ProductCard", () => {
	test("shows name and formatted price", () => {
		renderCard();

		expect(screen.getByText("RTX 5070")).toBeInTheDocument();
		expect(screen.getByText("£529.99")).toBeInTheDocument();
	});

	test("shows in stock when available", () => {
		renderCard({ inStock: true });

		expect(screen.getByText("In stock")).toBeInTheDocument();
	});

	test("shows out of stock when unavailable", () => {
		renderCard({ inStock: false });

		expect(screen.getAllByText("Out of stock")).toHaveLength(2);
	});

	test("shows image when imageUrl is set", () => {
		renderCard();

		expect(screen.getByRole("img", { name: "RTX 5070" })).toBeInTheDocument();
	});

	test("shows no image when imageUrl is null", () => {
		renderCard({ imageUrl: null });

		expect(screen.queryByRole("img")).not.toBeInTheDocument();
	});

	test("calls onAddToBasket with the product when clicked", async () => {
		const { onAddToBasket } = renderCard();

		await userEvent.click(screen.getByRole("button", { name: "Add to basket" }));

		expect(onAddToBasket).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
	});

	test("disables the button when out of stock", () => {
		renderCard({ inStock: false });

		expect(screen.getByRole("button", { name: "Out of stock" })).toBeDisabled();
	});

	test("links the image and name to the product page", () => {
		renderCard();

		const links = screen.getAllByRole("link", { name: "RTX 5070" });
		expect(links).toHaveLength(2);
		links.forEach((link) => expect(link).toHaveAttribute("href", "/products/1"));
	});
});
