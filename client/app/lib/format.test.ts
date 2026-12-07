import { describe, expect, test } from "vitest";
import { formatPrice } from "./format";

describe("formatPrice", () => {
	test("formats as pounds with two decimals", () => {
		expect(formatPrice(239.99)).toBe("£239.99");
	});

	test("adds trailing zeros", () => {
		expect(formatPrice(100)).toBe("£100.00");
	});

	test("adds thousands separators", () => {
		expect(formatPrice(1234.5)).toBe("£1,234.50");
	});

	test("rounds to two decimals", () => {
		expect(formatPrice(1009.9699999999999)).toBe("£1,009.97");
	});
});
