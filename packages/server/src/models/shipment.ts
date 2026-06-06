import { db, saveDb } from "../db/index.js";
import { shipments, orders } from "../db/schema.js";
import { Order } from "./order.js";
import { eq } from "drizzle-orm";

export type ShipmentStatus = "processing" | "dispatched" | "delivered" | "failed"

export interface ShipmentRecord{
    id: number;
    orderId: number;
    status: ShipmentStatus;
}

export class Shipment{
    readonly id: number;
    readonly orderId: number;
    readonly status: ShipmentStatus;

    constructor(record: ShipmentRecord){
        this.id = record.id;
        this.orderId = record.orderId;
        this.status = record.status
    }

        static findById(id: number){
        const query = db.select().from(shipments).where(eq(shipments.id, id)).get();
        return query ? new Shipment(query as ShipmentRecord) : null
    }

    static findByOrderId(orderId: number){
        const query = db.select().from(shipments).where(eq(shipments.orderId, orderId)).get();
        return query ? new Shipment(query as ShipmentRecord) : null
    }

    static listAll() {
        const results = db.select().from(shipments).all();
        return results.map(row => new Shipment(row as ShipmentRecord));
    }

    static createShipment(orderId: number){
        const order = Order.findById(orderId)
        if (!order)
            return {success: false, error: "Order not found."}
        if (order.status !== "paid")
            return {success: false, error: "Order hasn't been paid."}

        const existing = Shipment.findByOrderId(orderId);
        if (existing)
            return {success: false, error: "A shipment already exists."}

        db.insert(shipments).values({orderId, status: "processing"}).returning().get();

        db.update(orders).set({status: "shipped"}).where(eq(orders.id, orderId)).run();

        saveDb();

        return {success: true}
    }

    static updateStatus(id: number, status: ShipmentStatus){
        const result = Shipment.findById(id);
        if (!result)
            return {success: false, error: "shipment not found."};

        db.update(shipments)
            .set({status})
            .where(eq(shipments.id, id))
            .run();

        if (status === "delivered"){
            db.update(orders).set({status: "completed"}).where(eq(orders.id, shipments.orderId)).run();
        }

        saveDb();

        return {success: true}
    }

    delivered(){
        return this.status === "delivered";
        
    }

    failed(){
        return this.status === "failed";
    }
}