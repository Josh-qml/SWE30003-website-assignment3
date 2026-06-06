import { db, saveDb } from "../db/index.js";
import { cartItems, books } from "../db/schema.js";
import { eq, and } from "drizzle-orm";
import { InventoryRecord } from "./inventoryRecord.js";

export interface CartItemRecord {
  id: number;
  bookId: number;
  title: string;
  author: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface CartSummary {
  items: CartItemRecord[];
  total: number;
}

export class ShoppingCart {
  // Get the current cart contents for a customer
  static getCart(customerId: number): CartSummary {
    const items = db
      .select({
        id: cartItems.id,
        bookId: cartItems.bookId,
        quantity: cartItems.quantity,
        title: books.title,
        author: books.author,
        price: books.price,
        stock: books.stock,
      })
      .from(cartItems)
      .innerJoin(books, eq(cartItems.bookId, books.id))
      .where(eq(cartItems.customerId, customerId))
      .all();

    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    return {
      items,
      total: Math.round(total * 100) / 100,
    };
  }

  // Add a book to the cart
  // Increases quantity if book is already in cart
  static addBook(
    customerId: number,
    bookId: number,
    quantity: number = 1
  ): { success: true } | { success: false; error: string } {
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { success: false, error: "Quantity must be a positive whole number." };
    }

    // Check book exists
    const book = db.select().from(books).where(eq(books.id, bookId)).get();

    if (!book) {
      return { success: false, error: "Book not found." };
    }

    // Check existing cart item
    const existing = db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.customerId, customerId), eq(cartItems.bookId, bookId)))
      .get();

    const totalRequested = (existing?.quantity ?? 0) + quantity;

    // Check stock availability via InventoryRecord
    if (!InventoryRecord.isInStock(bookId, totalRequested)) {
      const currentStock = InventoryRecord.getStock(bookId) ?? 0;
      const alreadyInCart = existing?.quantity ?? 0;

      if (alreadyInCart > 0) {
        return {
          success: false,
          error: `Only ${currentStock} copies available. You already have ${alreadyInCart} in your cart.`,
        };
      }

      return {
        success: false,
        error: `Only ${currentStock} copies available in stock.`,
      };
    }

    if (existing) {
      db.update(cartItems)
        .set({ quantity: totalRequested })
        .where(eq(cartItems.id, existing.id))
        .run();
    } else {
      db.insert(cartItems)
        .values({ customerId, bookId, quantity })
        .run();
    }

    saveDb();

    return { success: true };
  }

  // Update the quantity of a specific book in the cart
  static updateQuantity(
    customerId: number,
    bookId: number,
    quantity: number
  ): { success: true } | { success: false; error: string } {
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { success: false, error: "Quantity must be a positive whole number." };
    }

    const existing = db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.customerId, customerId), eq(cartItems.bookId, bookId)))
      .get();

    if (!existing) {
      return { success: false, error: "Item not found in cart." };
    }

    // Check stock availability via InventoryRecord
    if (!InventoryRecord.isInStock(bookId, quantity)) {
      const currentStock = InventoryRecord.getStock(bookId) ?? 0;
      return {
        success: false,
        error: `Only ${currentStock} copies available in stock.`,
      };
    }

    db.update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, existing.id))
      .run();

    saveDb();

    return { success: true };
  }

  // Remove a specific book from the cart
  static removeBook(
    customerId: number,
    bookId: number
  ): { success: true } | { success: false; error: string } {
    const existing = db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.customerId, customerId), eq(cartItems.bookId, bookId)))
      .get();

    if (!existing) {
      return { success: false, error: "Item not found in cart." };
    }

    db.delete(cartItems)
      .where(and(eq(cartItems.customerId, customerId), eq(cartItems.bookId, bookId)))
      .run();

    saveDb();

    return { success: true };
  }

  // Clear the entire cart
  // Called after successful checkout
  static clearCart(customerId: number): void {
    db.delete(cartItems).where(eq(cartItems.customerId, customerId)).run();
    saveDb();
  }

  // Calculate the cart total
  static calculateTotal(customerId: number): number {
    const cart = ShoppingCart.getCart(customerId);
    return cart.total;
  }

  // Check if cart is empty
  static isEmpty(customerId: number): boolean {
    const cart = ShoppingCart.getCart(customerId);
    return cart.items.length === 0;
  }
}
