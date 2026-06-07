import { Hono } from "hono";
import { Catalogue } from "../models/catalogue.js";
import { Book } from "../models/book.js";

const books = new Hono();

books.get("/", (c) => {
  const categoryId = c.req.query("categoryId");
  const query = c.req.query("q");

  if (query) {
    return c.json(Catalogue.search(query));
  }

  const list = categoryId
    ? Catalogue.listAll(Number(categoryId))
    : Catalogue.listAll();
  return c.json(list.map((b) => b.toRecord()));
});

books.get("/categories", (c) => {
  return c.json(Catalogue.listCategories());
});

books.get("/:id", (c) => {
  const id = Number(c.req.param("id"));
  const book = Book.findById(id);
  if (!book) return c.json({ success: false, error: "Book not found" }, 404);
  return c.json(book.toRecord());
});

export default books;