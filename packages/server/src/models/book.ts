import { db } from "../db/index.js";
import { books, categories } from "../db/schema.js";
import { eq } from "drizzle-orm";

export interface BookRecord{
    id: number;
    title: string;
    author: string;
    price: number;
    description: string | null;
    categoryId: number | null;
    categoryName: string | null;
    stock: number;
}

export class Book{
    readonly id: number;
    readonly title: string;
    readonly author: string;
    readonly price: number;
    readonly description: string | null;
    readonly categoryId: number | null;
    readonly categoryName: string | null;
    readonly stock: number;

    constructor(record: BookRecord){
        this.id = record.id;
        this.title = record.title;
        this.author = record.author
        this.price = record.price
        this.description = record.description
        this.categoryId = record.categoryId
        this.categoryName = record.categoryName
        this.stock = record.stock
    }

    static findById(id: number){
        const query = db
            .select({
                id: books.id,
                title: books.title,
                author: books.author,
                price: books.price,
                description: books.description,
                categoryId: books.categoryId,
                categoryName: categories.name,
                stock: books.stock,
            })
            .from(books)
            .leftJoin(categories, eq(books.categoryId, categories.id))
            .where(eq(books.id, id))
            .get();
        return query ? new Book(query) : null;
    }

    isAvailable(qty = 1): boolean{
        return this.stock >= qty;
    }

    toRecord(): BookRecord{
        return{
            id: this.id,
            title: this.title,
            author: this.author,
            price: this.price,
            description: this.description,
            categoryId: this.categoryId,
            categoryName: this.categoryName,
            stock: this.stock,
            }
        }
}