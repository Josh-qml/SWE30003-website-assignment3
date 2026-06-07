import { Hono } from "hono";
import { Shipment } from "../models/shipment.js";

const shipments = new Hono();

shipments.get("/", (c) => {
  return c.json(Shipment.listAll());
});

shipments.get("/:id", (c) => {
  const id = Number(c.req.param("id"));
  const shipment = Shipment.findById(id);
  if (!shipment) return c.json({ success: false, error: "Shipment not found" }, 404);
  return c.json(shipment);
});

shipments.get("/order/:orderId", (c) => {
  const orderId = Number(c.req.param("orderId"));
  const shipment = Shipment.findByOrderId(orderId);
  if (!shipment) return c.json({ success: false, error: "Shipment not found" }, 404);
  return c.json(shipment);
});

export default shipments;