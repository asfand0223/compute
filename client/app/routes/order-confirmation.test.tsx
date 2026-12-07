import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { beforeEach, describe, expect, test, vi } from "vitest";
import OrderConfirmation, { clientLoader } from "./order-confirmation";
import { getOrder } from "~/lib/ordersApi";

vi.mock("~/lib/ordersApi", () => ({ getOrder: vi.fn() }));

const order = {
	reference: "ref-1",
	status: "pending",
	total: 579.98,
	items: [
		{ productId: 1, productName: "CPU", quantity: 2, unitPrice: 239.99, lineTotal: 479.98 },
		{ productId: 2, productName: "Cooler", quantity: 1, unitPrice: 100, lineTotal: 100 },
	],
	createdAt: "",
};

function renderPage() {
	const Stub = createRoutesStub([
		{
			path: "/orders/:reference",
			Component: OrderConfirmation,
			loader: (args) => clientLoader(args as never),
		},
	]);
	render(<Stub initialEntries={["/orders/ref-1"]} />);
}

beforeEach(() => {
	vi.mocked(getOrder).mockReset();
});

describe("Order confirmation page", () => {
	test("shows the order items and total", async () => {
		vi.mocked(getOrder).mockResolvedValue(order);
		renderPage();

		expect(await screen.findByText("Thanks for your order")).toBeInTheDocument();
		expect(screen.getByText("2 × CPU")).toBeInTheDocument();
		expect(screen.getByText("£479.98")).toBeInTheDocument();
		expect(screen.getByText("Total: £579.98")).toBeInTheDocument();
	});

	test("loads the order using the reference from the URL", async () => {
		vi.mocked(getOrder).mockResolvedValue(order);
		renderPage();

		await screen.findByText("Thanks for your order");
		expect(getOrder).toHaveBeenCalledWith("ref-1");
	});

	test("shows not found when the order doesn't exist", async () => {
		vi.mocked(getOrder).mockResolvedValue(null);
		renderPage();

		expect(await screen.findByText("Order not found")).toBeInTheDocument();
	});
});
