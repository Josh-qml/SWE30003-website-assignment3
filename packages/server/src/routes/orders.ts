import { Hono } from "hono";
import { AuthEnv, sessionAuth } from "../middleware/auth.js";
import { Order } from "../models/order.js";
import { Receipt } from "../models/receipt.js";

const orders = new Hono<AuthEnv>();

orders.use("/*", sessionAuth);

orders.post("/", (c) => {
  const userId = c.get("userId");
  return c.req.json<{ address: string }>().then(({ address }) => {
    const result = Order.createOrder(userId, address);
    return c.json(result);
  });
});

orders.get("/", (c) => {
  const userId = c.get("userId");
  const customerOrders = Order.getCustomerOrders(userId);
  return c.json(customerOrders.map((o) => ({
    id: o.id,
    status: o.status,
    total: o.total,
    address: o.address,
    createdAt: o.createdAt,
    items: o.items,
  })));
});

orders.get("/:id", (c) => {
  const orderId = Number(c.req.param("id"));
  const order = Order.findById(orderId);
  if (!order) return c.json({ success: false, error: "Order not found" }, 404);
  return c.json({
    id: order.id,
    status: order.status,
    total: order.total,
    address: order.address,
    createdAt: order.createdAt,
    items: order.items,
  });
});

orders.get("/:id/receipt", (c) => {
  const userId = c.get("userId");
  const orderId = Number(c.req.param("id"));
  const result = Receipt.generate(orderId, userId);
  return c.json(result);
});

orders.post("/:id/cancel", (c) => {
  const orderId = Number(c.req.param("id"));
  const result = Order.cancelOrder(orderId);
  return c.json(result);
});

export default orders;