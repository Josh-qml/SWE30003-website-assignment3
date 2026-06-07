import { Order } from "./order";
import { User } from "./user";

export interface ReceiptRecord{
    receiptNumber: string;
    customerName: string;
    customerEmail: string;
    items:{
        title: string;
        author: string;
        quantity: number;
        price: number;
        lineTotal: number;
    }[];
    total: number;
}

export class Receipt{
    static generate(orderId: number, userId: number){
        const order = Order.findById(orderId);
        
        if (!order)
            return {success: false, error: "Order not found."};

        const customer = User.findUserById(userId);
        if (!customer)
            return {success: false, error: "Customer not found."}

        const items = order.items.map(item => ({
            title: item.title,
            author: item.author,
            quantity: item.quantity,
            price: item.price,
            lineTotal: Math.round(item.price * item.quantity * 100) / 100,
        }));

        return{
            success: true,
            data: {
                receiptNumber: `REC-${orderId}`,
                customerName: customer.name,
                customerEmail: customer.email,
                items,
                total: order.total,
            }
        }
    }
    
}