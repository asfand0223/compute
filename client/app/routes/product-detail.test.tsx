import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { beforeEach, describe, expect, test, vi } from "vitest";
import ProductDetail, { clientLoader } from "./product-detail";
import { BasketProvider } from "~/context/BasketContext";
import { resetForTests } from "~/lib/basketStore";
import { getProduct } from "~/lib/productsApi";

vi.mock("~/lib/productsApi", () => ({ getProduct: vi.fn() }));

const product = {
	id: 1,
	name: "RTX 5070",
	description: "Graphics card",
	price: 529.99,
	imageUrl: null,
	inStock: true,
};

function renderPage(path = "/products/1") {
	const Stub = createRoutesStub([
		{
			path: "/products/:id",
			Component: ProductDetail,
			loader: (args) => clientLoader(args as never),
		},
	]);
	render(
		<BasketProvider>
			<Stub initialEntries={[path]} />
		</BasketProvider>
	);
}

beforeEach(() => {
	localStorage.clear();
	sessionStorage.clear();
	resetForTests();
	vi.mocked(getProduct).mockReset();
});

describe("Product detail page", () => {
	test("shows the product details", async () => {
		vi.mocked(getProduct).mockResolvedValue(product);
		renderPage();

		expect(await screen.findByRole("heading", { name: "RTX 5070" })).toBeInTheDocument();
		expect(screen.getByText("Graphics card")).toBeInTheDocument();
		expect(screen.getByText("£529.99")).toBeInTheDocument();
	});

	test("loads the product using the id from the URL", async () => {
		vi.mocked(getProduct).mockResolvedValue(product);
		renderPage("/products/1");

		await screen.findByRole("heading", { name: "RTX 5070" });
		expect(getProduct).toHaveBeenCalledWith(1);
	});

	test("adds the product to the basket", async () => {
		vi.mocked(getProduct).mockResolvedValue(product);
		renderPage();

		await userEvent.click(await screen.findByRole("button", { name: "Add to basket" }));

		const saved = JSON.parse(localStorage.getItem("basket")!);
		expect(saved.items).toEqual([{ productId: 1, name: "RTX 5070", price: 529.99, quantity: 1 }]);
	});

	test("disables add to basket when out of stock", async () => {
		vi.mocked(getProduct).mockResolvedValue({ ...product, inStock: false });
		renderPage();

		expect(await screen.findByRole("button", { name: "Out of stock" })).toBeDisabled();
	});

	test("shows not found when the product doesn't exist", async () => {
		vi.mocked(getProduct).mockResolvedValue(null);
		renderPage("/products/999");

		expect(await screen.findByText("Product not found")).toBeInTheDocument();
	});
});
