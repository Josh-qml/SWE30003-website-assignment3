import { db, saveDb } from "../db/index.js";
import { books, categories } from "../db/schema.js"
import { eq, or, like } from "drizzle-orm";
import { Book } from "./book.js";

export interface NewBook{
    title: string;
    author: string;
    price: number;
    description: string;
    categoryId: number;
    stock: number;
    isbn?: string;
}

export class Catalogue{


    // List all books by category
    private static withCategory(){
        return db
            .select({
                id: books.id,
                title: books.title,
                author: books.author,
                price: books.price,
                description: books.description,
                categoryId: books.categoryId,
                stock: books.stock,
                isbn: books.isbn,
            })
            .from(books)
            .leftJoin(categories, eq(books.categoryId, categories.id))
    }


    static listAll(categoryId?: number) {
        let results = Catalogue.withCategory().all()

        if (categoryId !== undefined)
            results = results.filter(b => b.categoryId === categoryId);

        return results.map(row => new Book(row));
    }

    static search(query: string){
        if (!query?.trim()) return [];

        const term = `%${query.trim()}%`;
        return Catalogue.withCategory()
            .where(or(like(books.title, term), like(books.author, term)))
            .all()
            .map(row => new Book(row));

    }

    static addBook(data: NewBook){
        if (!data.title?.trim())
            return {success: false, error: "invalid title input"};
        if (!data.author?.trim())
            return {success: false, error: "Invalid author input"};
        if (typeof data.price !== "number" || data.price <= 0)
            return {success: false, error: "Invalid price input"};
        if (!Number.isInteger(data.stock) || data.stock <0)
            return {success: false, error: "Invalid stock input"};

        const newBook = db
            .insert(books)
            .values({
                title: data.title.trim(),
                author: data.author.trim(),
                price: Math.round(data.price * 100 ) / 100,
                description: data.description?.trim() ?? "",
                categoryId: data.categoryId,
                stock: data.stock,
                isbn: data.isbn ?? null,
            })
            .returning()
            .get();
        
        saveDb();

        return {success: true, data: newBook}
    }

    static updateBook(id: number, data: Partial<NewBook>){
        const result = Book.findById(id)

        if (!result)
            return {success: false, error: "Book not found"};

        db.update(books).set(data).where(eq(books.id, id)).run();

        saveDb();

        return {success: true};
        
    }

    static removeBook(id: number){        
        db.delete(books).where(eq(books.id, id)).run();
        saveDb();
        return {success: true}
    }


    static addCategory(newCat: string){
        if (!newCat?.trim())
            return {success: false, error: "Category name required"};

        const row = db.insert(categories).values({name: newCat.trim()}).returning().get();
        saveDb();
        return{success: true, data: row};
    }

    static listCategories(){
        return db.select().from(categories).all();
    }
}