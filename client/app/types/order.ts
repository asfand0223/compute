export type CreateOrderItemRequest = {
	productId: number;
	quantity: number;
};

export type CreateOrderRequest = {
	idempotencyKey: string;
	email: string;
	fullName: string;
	phone: string | null;
	addressLine1: string;
	addressLine2: string | null;
	city: string;
	postcode: string;
	items: CreateOrderItemRequest[];
};

export type OrderItemResponse = {
	productId: number;
	productName: string;
	quantity: number;
	unitPrice: number;
	lineTotal: number;
};

export type OrderResponse = {
	reference: string;
	status: string;
	total: number;
	items: OrderItemResponse[];
	createdAt: string;
};
