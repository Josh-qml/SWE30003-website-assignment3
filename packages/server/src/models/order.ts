import { db } from "../db/index.js";
import { eq } from "drizzle-orm";
import { ShoppingCart } from "./shoppingcart.js";
import { InventoryRecord } from "./inventoryRecord.js";
import { orders, orderItems, users} from "../db/schema.js"
import { Shipment } from "./shipment.js";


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
            items: this.getItems(query.id),
        });
    }

    static createOrder(customerId: number, address: string){
        const cart = ShoppingCart.getCart(customerId);
        if (cart.items.length === 0)
            return {success: false, error: "your cart is empty."}
        
        
        for (const item of cart.items){
            if (!InventoryRecord.inStock(item.bookId)){
                const available = InventoryRecord.getStock(item.bookId) ?? 0;
                return {success: false, error: "${item.title} only has ${available} left in stock."}
            }

        const query = db
            .insert(orders)
            .values({
                customerId,
                status:"pending",
                total: cart.total,
                address: address.trim(),
                createdAt: new Date(),toISOString(),
            })
            .returning()
            .get();

            


        }
    }


    static getCustomerOrders(){

    }

    static getAllOrders(){

    }

    static updateStatus(){

    }




}

