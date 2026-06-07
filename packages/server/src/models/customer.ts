import { db, saveDb } from "../db/index.js";
import { User, type UserRecord } from "./user.js";
import { users } from "../db/schema.js"
import { ShoppingCart } from "./shoppingcart.js";
import { Order } from "./order.js";
import { Invoice } from "./invoice.js";
import { Receipt } from "./receipt.js";



export class Customer extends User{

    getRole(): "customer" {
        return "customer";
    }

    static register(
        name: string, 
        email: string,
        password: string,
        address: string
    ): {success: true; record: UserRecord} | {success: false; error: string} {
        if (!name.trim())
            return {success: false, error: "Name field is empty."}
        if (!email.trim() || !email.includes("@") || !email.includes("."))
            return {success: false, error: "Invalid email address."}
        if (!password.trim() || password.trim().length < 8)
            return {success: false, error: "Password must be at least 8 characters long."}

        const normEmail = email.trim().toLowerCase();
        
        if (User.emailExists(normEmail))
            return {success: false, error: "An account with this email address already exists."}

        const newUser = db
            .insert(users)
            .values({name: name.trim(), email: normEmail, passwordHash: password.trim(), address: address.trim(), role: "customer"})
            .returning()
            .get();

        saveDb();

        return{
            success: true,
            record:{
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                address: newUser.address ?? "",
                role: newUser.role
            }
        }
    }

    getcart(){
        return ShoppingCart.getCart(this.id);
    }

    addToCart(bookId: number, quantity = 1){
        return ShoppingCart.addToCart(this.id, bookId, quantity);
    }

    removeFromCart(bookId: number){
        return ShoppingCart.removeFromCart(this.id, bookId)
    }

    updateCartItem(bookId: number, quantity: number){
        return ShoppingCart.updateQuantity(this.id, bookId, quantity);
    }

    clearCart(){
        ShoppingCart.clearCart(this.id);
    }

    getOrder(){
        return Order.getCustomerOrders(this.id);
    }

    placeOrder(address: string){
        return Order.createOrder(this.id, address)
    }

    getInvoice(orderId: number){
        return Invoice.generate(orderId, this.id);
    }

    getReceipt(orderId: number){
        return Receipt.generate(orderId, this.id);
    }
}

