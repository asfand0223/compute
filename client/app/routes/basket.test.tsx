import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, test } from "vitest";
import Basket from "./basket";
import { BasketProvider } from "~/context/BasketContext";
import { resetForTests } from "~/lib/basketStore";

const cpu = { productId: 1, name: "CPU", price: 239.99 };

function renderWithBasket(items: object[] = []) {
	localStorage.setItem("basket", JSON.stringify({ items }));
	render(
		<MemoryRouter>
			<BasketProvider>
				<Basket />
			</BasketProvider>
		</MemoryRouter>
	);
}

beforeEach(() => {
	localStorage.clear();
	resetForTests();
});

describe("Basket page", () => {
	test("shows empty message when basket is empty", () => {
		renderWithBasket();

		expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
	});

	test("shows items with line total and basket total", () => {
		renderWithBasket([{ ...cpu, quantity: 2 }]);

		expect(screen.getByText("CPU")).toBeInTheDocument();
		expect(screen.getByText("£479.98")).toBeInTheDocument();
		expect(screen.getByText("Total: £479.98")).toBeInTheDocument();
	});

	test("increase button raises quantity and totals", async () => {
		renderWithBasket([{ ...cpu, quantity: 1 }]);

		await userEvent.click(screen.getByRole("button", { name: "Increase CPU" }));

		expect(screen.getByText("2")).toBeInTheDocument();
		expect(screen.getByText("Total: £479.98")).toBeInTheDocument();
	});

	test("decrease button at quantity 1 removes the item", async () => {
		renderWithBasket([{ ...cpu, quantity: 1 }]);

		await userEvent.click(screen.getByRole("button", { name: "Decrease CPU" }));

		expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
	});

	test("remove button deletes the item", async () => {
		renderWithBasket([{ ...cpu, quantity: 3 }]);

		await userEvent.click(screen.getByRole("button", { name: "Remove" }));

		expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
	});
});
