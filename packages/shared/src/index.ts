import { z } from "zod";

export const UserSchema = z.object({
	id: z.number(),
	name: z.string(),
	email: z.string().email(),
	role: z.enum(["customer", "admin"]),
	address: z.string(),
});

export type User = z.infer<typeof UserSchema>;

export const ApiResponseSchema = z.discriminatedUnion("success", [
	z.object({
		success: z.literal(true),
		data: z.unknown(),
	}),
	z.object({
		success: z.literal(false),
		error: z.string(),
	}),
]);

export type ApiResponse<T> =
	| { success: true; data: T }
	| { success: false; error: string };

export const BookSchema = z.object({
	id: z.number(),
	title: z.string(),
	author: z.string(),
	price: z.number(),
	description: z.string().nullable(),
	categoryId: z.number().nullable(),
	stock: z.number(),
	isbn: z.string().nullable(),
});

export type Book = z.infer<typeof BookSchema>;

export const CategorySchema = z.object({
	id: z.number(),
	name: z.string(),
});

export type Category = z.infer<typeof CategorySchema>;

export const CartItemSchema = z.object({
	id: z.number(),
	bookId: z.number(),
	title: z.string(),
	author: z.string(),
	price: z.number(),
	quantity: z.number(),
	stock: z.number(),
	isbn: z.string().nullable(),
});

export type CartItem = z.infer<typeof CartItemSchema>;

export const CartSummarySchema = z.object({
	items: z.array(CartItemSchema),
	total: z.number(),
});

export type CartSummary = z.infer<typeof CartSummarySchema>;

export const OrderItemSchema = z.object({
	id: z.number(),
	orderId: z.number(),
	bookId: z.number(),
	title: z.string(),
	author: z.string(),
	price: z.number(),
	quantity: z.number(),
});

export type OrderItem = z.infer<typeof OrderItemSchema>;

export const OrderSchema = z.object({
	id: z.number(),
	status: z.enum(["pending", "paid", "shipped", "cancelled"]),
	total: z.number(),
	address: z.string(),
	createdAt: z.string(),
	items: z.array(OrderItemSchema),
});

export type Order = z.infer<typeof OrderSchema>;

export const ReceiptSchema = z.object({
	receiptNumber: z.string(),
	customerName: z.string(),
	customerEmail: z.string(),
	items: z.array(
		z.object({
			title: z.string(),
			author: z.string(),
			quantity: z.number(),
			price: z.number(),
			lineTotal: z.number(),
		}),
	),
	total: z.number(),
});

export type Receipt = z.infer<typeof ReceiptSchema>;

export const SalesReportSchema = z.object({
	from: z.string(),
	to: z.string(),
	totalOrders: z.number(),
	totalBooksSold: z.number(),
	totalRevenue: z.number(),
});

export type SalesReport = z.infer<typeof SalesReportSchema>;

export const DailySaleSchema = z.object({
	date: z.string(),
	orders: z.number(),
	revenue: z.number(),
});

export type DailySale = z.infer<typeof DailySaleSchema>;

export const InventoryItemSchema = z.object({
	id: z.number(),
	title: z.string(),
	author: z.string(),
	price: z.number(),
	description: z.string().nullable(),
	categoryId: z.number().nullable(),
	isbn: z.string().nullable(),
	stock: z.number(),
});

export type InventoryItem = z.infer<typeof InventoryItemSchema>;

export const ShipmentSchema = z.object({
	id: z.number(),
	orderId: z.number(),
	status: z.enum(["processing", "dispatched", "delivered", "failed"]),
});

export type Shipment = z.infer<typeof ShipmentSchema>;
