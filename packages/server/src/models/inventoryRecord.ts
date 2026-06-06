import { db, saveDb } from "../db";
import { books } from "../db/schema";
import { eq } from "drizzle-orm";
import { Book } from "./book";

export interface Inventory{
    bookId: number;
    title: string;
    author: string;
    price: number;
    categoryId: number | null;
    stock: number;
}

export class InventoryRecord{
    static listAll(): Book[]{
        return db
            .select()
            .from(books)
            .all()
            .map(row => new Book(row));
    }


    static inStock(bookId: number): boolean{
        const book = Book.findById(bookId);

        return book? book.isAvailable() : false;
    }

    static getStock(bookId: number){
        const book = Book.findById(bookId);
        return book ? book.stock: null;
    }


    static updateStock(bookId: number, newStock: number){
        if (!Number.isInteger(newStock) || newStock < 0)
            return {success: false, error: "invalid stock input."};

        const book = Book.findById(bookId);
        if (!book) return {success: false, error: "Book not found."}

        db.update(books).set({stock: newStock}).where(eq(books.id, bookId)).run();
        saveDb();
        return {success: true};
    }

    static reduceStock(bookId: number, amount: number){
        const book = Book.findById(bookId);
        if (!book) return {success: false, error: "Book not found."}

        if (!Number.isInteger(amount) || amount > book.stock)
            return {success: false, error: "invalid stock input."};

        db.update(books).set({stock: book.stock - amount}).where(eq(books.id, bookId)).run();
        saveDb();
        return {success: true};
    }
}