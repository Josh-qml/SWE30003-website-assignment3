import { eq, and } from "drizzle-orm";
import { cartItems, books } from "../db/schema.js";
import { db, saveDb } from "../db/index.js";
import { Book } from "./book.js";
import { InventoryRecord } from "./inventoryRecord.js";


export interface CartItemRecord{
    id: number;
    bookId: number;
    title: string;
    author: string;
    price: number;
    quantity: number;
    stock: number;
    isbn: string | null;
}

export interface CartSummary{
    items: CartItemRecord[];
    total: number;
}

export class ShoppingCart{

    // Retrieve customer's cart summary 
    static getCart(customerId: number): CartSummary{
        const items = db
            .select({
                id: cartItems.id,
                bookId: cartItems.bookId,
                quantity: cartItems.quantity,
                title: books.title,
                author: books.author,
                price: books.price,
                stock: books.stock,
                isbn: books.isbn,
            })
            .from(cartItems)
            .innerJoin(books, eq(cartItems.bookId, books.id))
            .where(eq(cartItems.customerId, customerId))
            .all();

        const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

        return{items, total: Math.round(total * 100) / 100};
    }


    // find the cart item
    private static findCartItem(customerId: number, bookId: number){
        return db
            .select()
            .from(cartItems)
            .where(and(eq(cartItems.customerId, customerId), eq(cartItems.bookId, bookId)))
            .get()
    }

    // add book to shoppnig cart
    static addToCart(customerId: number, bookId: number, quantity: number){
        
        if (!Number.isInteger(quantity) || quantity < 1)
            return {success: false, error: "Invalid input for quantity"}
        
        const book = Book.findById(bookId)
        if (!book || !book.isAvailable() )
            return {success: false, error: "This book is currently unavailable."}

        const bookInCart = ShoppingCart.findCartItem(customerId, bookId)
        const numBookInCart = (bookInCart?.quantity ?? 0)
        const totalBookRequested = numBookInCart + quantity
        const currentStock = InventoryRecord.getStock(bookId) ?? 0;
        
        if (!InventoryRecord.hasStock(bookId, totalBookRequested)){
            return{success: false, error: `There are only ${currentStock} available. You already have ${numBookInCart} in your cart.`}
        }
        
        if (bookInCart){
            db.update(cartItems)
                .set({quantity: totalBookRequested})
                .where(eq(cartItems.id, bookInCart.id))
                .run();
        } else{
            db.insert(cartItems)
                .values({customerId, bookId, quantity})
                .run();
        }

        saveDb();

        return {success: true};
        }


    // Update quantity of item in cart
    static updateQuantity(customerId: number, bookId: number, quantity: number){
            
        if (!Number.isInteger(quantity) || quantity < 1)
            return {success: false, error: "Invalid input for quantity"}

        const item = ShoppingCart.findCartItem(customerId, bookId)

        if (!item){
            return {success: false, error: "Item not found in cart."}
        }

        const stock = InventoryRecord.getStock(bookId) ?? 0

        if (quantity > stock){
            return {success: false, error: `Only ${stock} left in stock.`}
        }

        db.update(cartItems)
            .set({quantity})
            .where(eq(cartItems.id, item.id))
            .run();
        
        saveDb();

        return {success: true};
            
    }


    // Remove item in cart
    static removeFromCart(customerId: number, bookId: number){
        const item = ShoppingCart.findCartItem(customerId, bookId)
            
        if (!item){
            return {success: false, error: "Item not found in cart."}
        }

        db.delete(cartItems)
            .where(and(eq(cartItems.customerId, customerId), eq(cartItems.bookId, bookId)))
            .run();
            
        saveDb();

        return {success: true}
    }


    // Clear entire cart
    static clearCart(customerId: number){
        db.delete(cartItems).where(eq(cartItems.customerId, customerId)).run();
        saveDb()
        return {success: true};
    }


    // Calculate total price of all items in cart
    static calculateTotal(customerId: number): number{
        const cart = ShoppingCart.getCart(customerId);
        return cart.total;
    }


    // Check if cart is empty
    static isEmpty(customerId: number): boolean{
        const cart = ShoppingCart.getCart(customerId);
        return cart.items.length === 0;

    }
}