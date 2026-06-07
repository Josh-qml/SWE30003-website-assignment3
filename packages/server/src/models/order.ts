import { db, saveDb } from "../db/index.js";
import { eq } from "drizzle-orm";
import { ShoppingCart } from "./shoppingcart.js";
import { InventoryRecord } from "./inventoryRecord.js";
import { orders, orderItems} from "../db/schema.js"


export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled"


export interface OrderItems{
    id: number;
    orderId: number;
    bookId: number;
    title: string;
    author: string;
    price: number;
    quantity: number;
}

export interface Orders{
    id: number;
    customerId: number;
    status: OrderStatus;
    total: number;
    address: string;
    createdAt: string;
    items: OrderItems[];
}


export class Order{
    readonly id: number;
    readonly customerId: number;
    readonly status: OrderStatus;
    readonly total: number;
    readonly address: string;
    readonly createdAt: string;
    readonly items: OrderItems[]

    constructor(record: Orders) {
        this.id = record.id;
        this.customerId = record.customerId;
        this.status = record.status;
        this.total = record.total;
        this.address = record.address
        this.createdAt = record.createdAt
        this.items = record.items
    }

    private static getItems(orderId: number): OrderItems[]{
        return db.select().from(orderItems).where(eq(orderItems.orderId, orderId)).all();
    }


    static findById(id: number){
        const query = db.select().from(orders).where(eq(orders.id, id)).get();
        
        if (!query)
            return null;

        return new Order({
            ...query,
            status: query.status as OrderStatus,
            items: Order.getItems(query.id),
        });
    }


    static createOrder(customerId: number, address: string){
        const cart = ShoppingCart.getCart(customerId);
        if (cart.items.length === 0)
            return {success: false, error: "Your cart is empty."}
        
        if (!address.trim()){
            return{success: false, error: "Shipping address required."}
        }
        for (const item of cart.items){
            if (!InventoryRecord.hasStock(item.bookId, item.quantity)){
                const stock = InventoryRecord.getStock(item.bookId) ?? 0;
                return {success: false, error: `${item.title} only has ${stock} left in stock.`}
            }
        }

        const order = db
            .insert(orders)
            .values({
                customerId,
                status:"pending",
                total: cart.total,
                address: address.trim(),
                createdAt: new Date().toISOString(),
            })
            .returning()
            .get();

        for (const item of cart.items){
            db.insert(orderItems)
                .values({
                    orderId: order.id,
                    bookId: item.bookId,
                    title: item.title,
                    author: item.author,
                    price: item.price,
                    quantity: item.quantity,
                })
                .run();

            InventoryRecord.reduceStock(item.bookId, item.quantity);
        }
        
        ShoppingCart.clearCart(customerId);

        saveDb();

        return{success: true, data: Order.findById(order.id)};
    }
    

    static getCustomerOrders(customerId: number): Order[]{
        return db
            .select()
            .from(orders)
            .where(eq(orders.customerId, customerId))
            .all()
            .map(order => new Order({
                ...order,
                status: order.status as OrderStatus,
                items: Order.getItems(order.id),
            }));
    }


    static viewAllOrders(): Order[]{
        return db
            .select()
            .from(orders)
            .all()
            .map(order => new Order({
                ...order,
                status: order.status as OrderStatus,
                items: Order.getItems(order.id),
            }));
    }


    static updateStatus(orderId: number, status: OrderStatus){
        const order = Order.findById(orderId);

        if (!order){
            return {success: false, error: "Order not found."}
        }

        db.update(orders)
            .set({status})
            .where(eq(orders.id, orderId))
            .run();

        saveDb();

        return {success: true};

    }


    static cancelOrder(id: number){
        const order = Order.findById(id);
        if (!order){
            return{ success: false, error: "Order not found."}
        }

        if (order.status === "paid" || order.status === "shipped"){
            return {success: false, error: `Order has been ${order.status}, it cannot be cancelled.`}
        }

        for (const item of order.items){
            InventoryRecord.releaseStock(item.bookId, item.quantity);
        }

        db.update(orders).set({status: "cancelled"})
            .where(eq(orders.id, id))
            .run();
        
        saveDb();

        return {success: true};
    }

}

