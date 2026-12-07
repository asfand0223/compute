import { beforeEach, describe, expect, test } from "vitest";
import { clearCheckoutKey, getCheckoutKey } from "./checkoutKey";

beforeEach(() => {
	sessionStorage.clear();
});

describe("checkoutKey", () => {
	test("returns the same key on repeated calls", () => {
		expect(getCheckoutKey()).toBe(getCheckoutKey());
	});

	test("survives a 'refresh' because it is stored in sessionStorage", () => {
		const key = getCheckoutKey();

		expect(sessionStorage.getItem("checkoutKey")).toBe(key);
	});

	test("returns a new key after clearing", () => {
		const first = getCheckoutKey();
		clearCheckoutKey();

		expect(getCheckoutKey()).not.toBe(first);
	});
});
