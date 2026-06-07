import { Hono } from "hono";
import { AuthEnv, sessionAuth } from "../middleware/auth.js";
import { ShoppingCart } from "../models/shoppingcart.js";

const cart = new Hono<AuthEnv>();

cart.use("/*", sessionAuth);

cart.get("/", (c) => {
  const userId = c.get("userId");
  return c.json(ShoppingCart.getCart(userId));
});

cart.post("/add", (c) => {
  const userId = c.get("userId");
  return c.req.json<{ bookId: number; quantity?: number }>().then(({ bookId, quantity }) => {
    const result = ShoppingCart.addToCart(userId, bookId, quantity ?? 1);
    return c.json(result);
  });
});

cart.put("/update", (c) => {
  const userId = c.get("userId");
  return c.req.json<{ bookId: number; quantity: number }>().then(({ bookId, quantity }) => {
    const result = ShoppingCart.updateQuantity(userId, bookId, quantity);
    return c.json(result);
  });
});

cart.delete("/:bookId", (c) => {
  const userId = c.get("userId");
  const bookId = Number(c.req.param("bookId"));
  const result = ShoppingCart.removeFromCart(userId, bookId);
  return c.json(result);
});

cart.post("/clear", (c) => {
  const userId = c.get("userId");
  const result = ShoppingCart.clearCart(userId);
  return c.json(result);
});

export default cart;