import { db, saveDb } from "../db/index.js";
import { books, categories } from "../db/schema.js";
import { eq, like, or } from "drizzle-orm";

export interface BookRecord {
  id: number;
  title: string;
  author: string;
  price: number;
  description: string;
  categoryId: number | null;
  categoryName: string | null;
  stock: number;
}

export interface NewBookData {
  title: string;
  author: string;
  price: number;
  description: string;
  categoryId: number;
  stock: number;
}

export class Catalogue {
  // List all books, option to filter by category
  static listAll(categoryId?: number, inStockOnly?: boolean): BookRecord[] {
    const results = db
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
      .all();

    let filtered = results;

    if (categoryId !== undefined) {
      filtered = filtered.filter((b) => b.categoryId === categoryId);
    }

    if (inStockOnly) {
      filtered = filtered.filter((b) => b.stock > 0);
    }

    return filtered;
  }

  // Search books by title or author
  static search(query: string): BookRecord[] {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const term = `%${query.trim()}%`;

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
      })
      .from(books)
      .leftJoin(categories, eq(books.categoryId, categories.id))
      .where(or(like(books.title, term), like(books.author, term)))
      .all();
  }

  // Get a single book by ID
  static findById(id: number): BookRecord | null {
    const result = db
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

    return result ?? null;
  }

  // Add a new book to the catalogue
  static addBook(
    data: NewBookData
  ): { success: true; book: BookRecord } | { success: false; error: string } {
    // Validate required fields
    if (!data.title || data.title.trim().length === 0) {
      return { success: false, error: "Book title is required." };
    }

    if (!data.author || data.author.trim().length === 0) {
      return { success: false, error: "Author name is required." };
    }

    if (typeof data.price !== "number" || data.price <= 0) {
      return { success: false, error: "Price must be a positive number." };
    }

    if (!Number.isInteger(data.stock) || data.stock < 0) {
      return { success: false, error: "Stock must be a non-negative whole number." };
    }

    // Check category exists
    const category = db
      .select()
      .from(categories)
      .where(eq(categories.id, data.categoryId))
      .get();

    if (!category) {
      return { success: false, error: "Selected category does not exist." };
    }


    const newBook = db
      .insert(books)
      .values({
        title: data.title.trim(),
        author: data.author.trim(),
        price: Math.round(data.price * 100) / 100,
        description: (data.description ?? "").trim(),
        categoryId: data.categoryId,
        stock: data.stock,
      })
      .returning()
      .get();

    saveDb();

    return {
      success: true,
      book: {
        id: newBook.id,
        title: newBook.title,
        author: newBook.author,
        price: newBook.price,
        description: newBook.description,
        categoryId: newBook.categoryId,
        categoryName: category.name,
        stock: newBook.stock,
      },
    };
  }

  // Update an existing book's details
  static updateBook(
    id: number,
    updates: Partial<NewBookData>
  ): { success: true } | { success: false; error: string } {
    const existing = db.select().from(books).where(eq(books.id, id)).get();

    if (!existing) {
      return { success: false, error: "Book not found." };
    }

    const updateData: Partial<typeof books.$inferInsert> = {};

    if (updates.title !== undefined) {
      if (updates.title.trim().length === 0) {
        return { success: false, error: "Book title cannot be empty." };
      }
      updateData.title = updates.title.trim();
    }

    if (updates.author !== undefined) {
      if (updates.author.trim().length === 0) {
        return { success: false, error: "Author name cannot be empty." };
      }
      updateData.author = updates.author.trim();
    }

    if (updates.price !== undefined) {
      if (updates.price <= 0) {
        return { success: false, error: "Price must be a positive number." };
      }
      updateData.price = Math.round(updates.price * 100) / 100;
    }

    if (updates.stock !== undefined) {
      if (!Number.isInteger(updates.stock) || updates.stock < 0) {
        return { success: false, error: "Stock must be a non-negative whole number." };
      }
      updateData.stock = updates.stock;
    }

    if (updates.description !== undefined) {
      updateData.description = updates.description.trim();
    }

    if (updates.categoryId !== undefined) {
      const category = db
        .select()
        .from(categories)
        .where(eq(categories.id, updates.categoryId))
        .get();

      if (!category) {
        return { success: false, error: "Selected category does not exist." };
      }

      updateData.categoryId = updates.categoryId;
    }

    db.update(books).set(updateData).where(eq(books.id, id)).run();
    saveDb();

    return { success: true };
  }

  // List all categories
  static listCategories() {
    return db.select().from(categories).all();
  }

  // Add a new category
  static addCategory(
    name: string
  ): { success: true; category: { id: number; name: string } } | { success: false; error: string } {
    if (!name || name.trim().length === 0) {
      return { success: false, error: "Category name is required." };
    }

    const newCategory = db
      .insert(categories)
      .values({ name: name.trim() })
      .returning()
      .get();

    saveDb();

    return { success: true, category: newCategory };
  }
}
