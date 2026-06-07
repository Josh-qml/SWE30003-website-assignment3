import { Hono } from "hono";
import { AuthEnv, sessionAuth, adminOnly } from "../middleware/auth.js";
import { Catalogue } from "../models/catalogue.js";
import { InventoryRecord } from "../models/inventoryRecord.js";
import { Order, type OrderStatus } from "../models/order.js";
import { Shipment, type ShipmentStatus } from "../models/shipment.js";
import { SalesReport } from "../models/salesReport.js";
import type { NewBook } from "../models/catalogue.js";

const admin = new Hono<AuthEnv>();

admin.use("/*", sessionAuth);
admin.use("/*", adminOnly);

admin.post("/books", (c) => {
	return c.req.json<NewBook>().then((data) => {
		const result = Catalogue.addBook(data);
		return c.json(result);
	});
});

admin.put("/books/:id", (c) => {
	const bookId = Number(c.req.param("id"));
	return c.req.json<Partial<NewBook>>().then((data) => {
		const result = Catalogue.updateBook(bookId, data);
		return c.json(result);
	});
});

admin.delete("/books/:id", (c) => {
	const bookId = Number(c.req.param("id"));
	const result = Catalogue.removeBook(bookId);
	return c.json(result);
});

admin.post("/categories", (c) => {
	return c.req.json<{ name: string }>().then(({ name }) => {
		const result = Catalogue.addCategory(name);
		return c.json(result);
	});
});

admin.get("/inventory", (c) => {
	const inventory = InventoryRecord.listAll();
	return c.json(inventory.map((b) => b.toRecord()));
});

admin.put("/inventory/:bookId", (c) => {
	const bookId = Number(c.req.param("bookId"));
	return c.req.json<{ qty: number }>().then(({ qty }) => {
		const result = InventoryRecord.updateStock(bookId, qty);
		return c.json(result);
	});
});

admin.get("/orders", (c) => {
	const orders = Order.viewAllOrders();
	return c.json(
		orders.map((o) => ({
			id: o.id,
			customerId: o.customerId,
			status: o.status,
			total: o.total,
			address: o.address,
			createdAt: o.createdAt,
			items: o.items,
		})),
	);
});

admin.put("/orders/:orderId/status", (c) => {
	const orderId = Number(c.req.param("orderId"));
	return c.req.json<{ status: OrderStatus }>().then(({ status }) => {
		const result = Order.updateStatus(orderId, status);
		return c.json(result);
	});
});

admin.get("/orders/paid", (c) => {
	const paidOrders = Order.viewAllOrders().filter((o) => o.status === "paid");
	return c.json(
		paidOrders.map((o) => ({
			id: o.id,
			customerId: o.customerId,
			status: o.status,
			total: o.total,
			address: o.address,
			createdAt: o.createdAt,
			items: o.items,
		})),
	);
});

admin.post("/shipments", (c) => {
	return c.req.json<{ orderId: number }>().then(({ orderId }) => {
		const result = Shipment.createShipment(orderId);
		return c.json(result);
	});
});

admin.put("/shipments/:id/status", (c) => {
	const shipmentId = Number(c.req.param("id"));
	return c.req.json<{ status: ShipmentStatus }>().then(({ status }) => {
		const result = Shipment.updateStatus(shipmentId, status);
		return c.json(result);
	});
});

admin.get("/sales-report", (c) => {
	const from = c.req.query("from");
	const to = c.req.query("to");
	const report = SalesReport.generate(from, to);
	return c.json(report);
});

admin.get("/sales-report/daily", (c) => {
	const from = c.req.query("from");
	const to = c.req.query("to");
	let paidOrders = Order.viewAllOrders().filter(
		(o) => o.status === "paid" || o.status === "shipped",
	);
	if (from) paidOrders = paidOrders.filter((o) => o.createdAt >= from);
	if (to) {
		const toDate = new Date(to);
		toDate.setDate(toDate.getDate() + 1);
		paidOrders = paidOrders.filter((o) => o.createdAt < toDate.toISOString());
	}
	const daily = SalesReport.daily(paidOrders);
	return c.json(daily);
});

admin.get("/shipments", (c) => {
	const shipments = Shipment.listAll();
	return c.json(shipments);
});

export default admin;
