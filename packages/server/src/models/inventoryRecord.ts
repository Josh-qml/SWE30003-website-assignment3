import { db, saveDb } from "../db/index.js";
import { books, categories } from "../db/schema";
import { eq } from "drizzle-orm";
import { Book } from "./book.js";

export interface Inventory{
    bookId: number;
    title: string;
    author: string;
    price: number;
    categoryId: number | null;
    categoryName: string | null;
    stock: number;
}

export class InventoryRecord{
    static listAll(): Book[]{
        return db
            .select({
                id: books.id,
                title: books.title,
                author: books.author,
                price: books.price,
                description: books.description,
                categoryId: books.categoryId,
                categoryName: categories.name,
                stock: books.stock,
                isbn: books.isbn,
            })
            .from(books)
            .leftJoin(categories, eq(books.categoryId, categories.id))
            .all()
            .map(row => new Book(row));
    }


    static inStock(bookId: number): boolean{
        const book = Book.findById(bookId);
        return book? book.isAvailable() : false;
    }

    static hasStock(bookId: number, quantity: number): boolean{
        const book = Book.findById(bookId);
        return book? book.stock >= quantity : false;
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

    static releaseStock(bookId: number, amount: number){
        if (!Number.isInteger(amount) || amount < 1){
            return {success: false, error: "Invalid amount"}
        }

        const book = Book.findById(bookId);

        if (!book){
            return {success: false, error: "Book not found."}
        }

        db.update(books).set({stock: book.stock + amount}).where(eq(books.id, bookId)).run();

        saveDb();

        return {success: true};

    }
}