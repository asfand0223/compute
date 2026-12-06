import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { ProductCard } from "./ProductCard";
import type { Product } from "~/types/product";

const product: Product = {
	id: 1,
	name: "RTX 5070",
	description: "Graphics card",
	price: 529.99,
	imageUrl: "https://example.com/gpu.png",
	inStock: true,
};

const renderCard = (overrides: Partial<Product> = {}) =>
	render(
		<ul>
			<ProductCard product={{ ...product, ...overrides }} />
		</ul>
	);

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

		expect(screen.getByText("Out of stock")).toBeInTheDocument();
	});

	test("shows image when imageUrl is set", () => {
		renderCard();

		expect(screen.getByRole("img", { name: "RTX 5070" })).toBeInTheDocument();
	});

	test("shows no image when imageUrl is null", () => {
		renderCard({ imageUrl: null });

		expect(screen.queryByRole("img")).not.toBeInTheDocument();
	});
});
