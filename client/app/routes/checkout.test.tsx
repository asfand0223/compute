import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, test, vi } from "vitest";
import Checkout from "./checkout";
import { BasketProvider } from "~/context/BasketContext";
import { resetForTests } from "~/lib/basketStore";
import { createOrder } from "~/lib/ordersApi";

vi.mock("~/lib/ordersApi", () => ({ createOrder: vi.fn() }));

const cpu = { productId: 1, name: "CPU", price: 239.99, quantity: 2 };
const order = { reference: "ref-123", status: "pending", total: 479.98, items: [], createdAt: "" };

function renderCheckout(items: object[] = [cpu]) {
	localStorage.setItem("basket", JSON.stringify({ items }));
	render(
		<MemoryRouter initialEntries={["/checkout"]}>
			<BasketProvider>
				<Routes>
					<Route path="/checkout" element={<Checkout />} />
					<Route path="/orders/:reference" element={<p>Confirmation page</p>} />
				</Routes>
			</BasketProvider>
		</MemoryRouter>
	);
}

async function fillForm() {
	const user = userEvent.setup();
	await user.type(screen.getByLabelText("Email"), "test@example.com");
	await user.type(screen.getByLabelText("Full name"), "Test Customer");
	await user.type(screen.getByLabelText("Address line 1"), "1 Test Street");
	await user.type(screen.getByLabelText("City"), "London");
	await user.type(screen.getByLabelText("Postcode"), "SW1A 1AA");
	return user;
}

beforeEach(() => {
	localStorage.clear();
	sessionStorage.clear();
	resetForTests();
	vi.mocked(createOrder).mockReset();
});

describe("Checkout page", () => {
	test("shows empty message when basket is empty", () => {
		renderCheckout([]);

		expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
	});

	test("sends product ids and quantities but no prices", async () => {
		vi.mocked(createOrder).mockResolvedValue({ ok: true, order });
		renderCheckout();

		const user = await fillForm();
		await user.click(screen.getByRole("button", { name: "Place order" }));

		const sent = vi.mocked(createOrder).mock.calls[0][0];
		expect(sent.items).toEqual([{ productId: 1, quantity: 2 }]);
		expect(sent.idempotencyKey).toBeTruthy();
	});

	test("goes to confirmation and empties the basket on success", async () => {
		vi.mocked(createOrder).mockResolvedValue({ ok: true, order });
		renderCheckout();

		const user = await fillForm();
		await user.click(screen.getByRole("button", { name: "Place order" }));

		expect(await screen.findByText("Confirmation page")).toBeInTheDocument();
		expect(JSON.parse(localStorage.getItem("basket")!).items).toEqual([]);
	});

	test("shows the error and keeps the basket on failure", async () => {
		vi.mocked(createOrder).mockResolvedValue({ ok: false, error: "Not enough stock for CPU" });
		renderCheckout();

		const user = await fillForm();
		await user.click(screen.getByRole("button", { name: "Place order" }));

		expect(await screen.findByRole("alert")).toHaveTextContent("Not enough stock for CPU");
		expect(JSON.parse(localStorage.getItem("basket")!).items).toHaveLength(1);
		expect(screen.getByRole("button", { name: "Place order" })).toBeEnabled();
	});

	test("uses the same idempotency key when submitting twice", async () => {
		vi.mocked(createOrder).mockResolvedValue({ ok: false, error: "Try again" });
		renderCheckout();

		const user = await fillForm();
		await user.click(screen.getByRole("button", { name: "Place order" }));
		await screen.findByRole("alert");
		await user.click(screen.getByRole("button", { name: "Place order" }));

		const [first, second] = vi.mocked(createOrder).mock.calls;
		expect(first[0].idempotencyKey).toBe(second[0].idempotencyKey);
	});
});
