import { beforeEach, describe, expect, test, vi } from "vitest";
import { getSnapshot, resetForTests, subscribe, update } from "./basketStore";
import { addItem } from "./basket";

const cpu = { productId: 1, name: "CPU", price: 239.99 };

beforeEach(() => {
	localStorage.clear();
	resetForTests();
});

describe("basketStore", () => {
	test("starts empty when nothing is saved", () => {
		expect(getSnapshot().items).toEqual([]);
	});

	test("loads a saved basket from localStorage", () => {
		localStorage.setItem("basket", JSON.stringify({ items: [{ ...cpu, quantity: 2 }] }));

		expect(getSnapshot().items).toEqual([{ ...cpu, quantity: 2 }]);
	});

	test("falls back to empty when saved data is corrupt", () => {
		localStorage.setItem("basket", "not json{");

		expect(getSnapshot().items).toEqual([]);
	});

	test("falls back to empty when saved data has the wrong shape", () => {
		localStorage.setItem("basket", JSON.stringify({ foo: "bar" }));

		expect(getSnapshot().items).toEqual([]);
	});

	test("update saves the new basket to localStorage", () => {
		update((b) => addItem(b, cpu));

		const saved = JSON.parse(localStorage.getItem("basket")!);
		expect(saved.items).toEqual([{ ...cpu, quantity: 1 }]);
	});

	test("update notifies subscribers", () => {
		const listener = vi.fn();
		subscribe(listener);

		update((b) => addItem(b, cpu));

		expect(listener).toHaveBeenCalledTimes(1);
	});

	test("unsubscribed listeners are not notified", () => {
		const listener = vi.fn();
		const unsubscribe = subscribe(listener);
		unsubscribe();

		update((b) => addItem(b, cpu));

		expect(listener).not.toHaveBeenCalled();
	});

	test("returns the same object until updated", () => {
		expect(getSnapshot()).toBe(getSnapshot());
	});
});
