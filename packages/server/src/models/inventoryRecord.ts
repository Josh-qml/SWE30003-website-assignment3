import { db, saveDb } from "../db/index.js";
import { books, categories } from "../db/schema.js";
import { eq } from "drizzle-orm";

export interface InventoryEntry {
  bookId: number;
  title: string;
  author: string;
  price: number;
  stock: number;
  categoryId: number | null;
  categoryName: string | null;
}

export class InventoryRecord {
  // Get full inventory list with stock levels
  static listAll(): InventoryEntry[] {
    return db
      .select({
        bookId: books.id,
        title: books.title,
        author: books.author,
        price: books.price,
        stock: books.stock,
        categoryId: books.categoryId,
        categoryName: categories.name,
      })
      .from(books)
      .leftJoin(categories, eq(books.categoryId, categories.id))
      .all();
  }

  // Check whether a book is in stock
  static isInStock(bookId: number, requiredQuantity: number = 1): boolean {
    const book = db.select().from(books).where(eq(books.id, bookId)).get();

    if (!book) return false;

    return book.stock >= requiredQuantity;
  }

  // Get the current stock level for a book
  static getStock(bookId: number): number | null {
    const book = db.select().from(books).where(eq(books.id, bookId)).get();

    return book ? book.stock : null;
  }

  // Reduce stock after an order is confirmed 
  // Returns false if insufficient stock, preventing overselling
  static reduceStock(
    bookId: number,
    quantity: number
  ): { success: true } | { success: false; error: string } {
    const book = db.select().from(books).where(eq(books.id, bookId)).get();

    if (!book) {
      return { success: false, error: `Book ID ${bookId} not found.` };
    }

    if (book.stock < quantity) {
      return {
        success: false,
        error: `Insufficient stock for "${book.title}". Available: ${book.stock}, requested: ${quantity}.`,
      };
    }

    db.update(books)
      .set({ stock: book.stock - quantity })
      .where(eq(books.id, bookId))
      .run();

    saveDb();

    return { success: true };
  }

  // ─── Update stock to a new absolute quantity (admin restocking) ────────────
  static updateStock(
    bookId: number,
    newStock: number
  ): { success: true } | { success: false; error: string } {
    if (!Number.isInteger(newStock) || newStock < 0) {
      return { success: false, error: "Stock must be a non-negative whole number." };
    }

    const book = db.select().from(books).where(eq(books.id, bookId)).get();

    if (!book) {
      return { success: false, error: "Book not found." };
    }

    db.update(books)
      .set({ stock: newStock })
      .where(eq(books.id, bookId))
      .run();

    saveDb();

    return { success: true };
  }

  // ─── Release reserved stock (e.g. when order is cancelled) ────────────────
  static releaseStock(
    bookId: number,
    quantity: number
  ): { success: true } | { success: false; error: string } {
    const book = db.select().from(books).where(eq(books.id, bookId)).get();

    if (!book) {
      return { success: false, error: `Book ID ${bookId} not found.` };
    }

    db.update(books)
      .set({ stock: book.stock + quantity })
      .where(eq(books.id, bookId))
      .run();

    saveDb();

    return { success: true };
  }

  // ─── Check if a book is out of stock ──────────────────────────────────────
  static isOutOfStock(bookId: number): boolean {
    const stock = InventoryRecord.getStock(bookId);
    return stock === null || stock === 0;
  }
}
