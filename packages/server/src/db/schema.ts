import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
});

export const books = sqliteTable("books", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  author: text("author").notNull(),
  price: real("price").notNull(),
  description: text("description").notNull().default(""),
  categoryId: integer("category_id"),
  stock: integer("stock").notNull().default(0),
  isbn: text("isbn"),
});

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", {enum: ["customer", "admin"]}).notNull().default("customer"),
  address: text("address").default("")
});

export const cartItems = sqliteTable("cart_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customerId: integer("customer_id").notNull(),
  bookId: integer("book_id").notNull(),
  quantity: integer("quantity").notNull().default(1),
});

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customerId: integer("customer_id").notNull(),
  status: text("status").notNull().default("pending"),
  total: real("total").notNull(),
  address: text("address").notNull(),
  createdAt: text("created_at").notNull(),
});

export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").notNull(),
  bookId: integer("book_id").notNull(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  price: real("price_at_purchase").notNull(),
  quantity: integer("quantity").notNull(),
});

export const shipments = sqliteTable("shipments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("orderId").notNull(),
  status: text("status", {enum: ["processing", "dispatched", "delivered", "failed"]}).notNull().default("processing"),
});