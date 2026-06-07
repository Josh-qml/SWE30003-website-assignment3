import { Hono } from "hono";
import { setCookie, deleteCookie } from "hono/cookie";
import { Customer } from "../models/customer.js";
import { User } from "../models/user.js";

const auth = new Hono();

auth.post("/register", (c) => {
  const body = c.req.json<{ name: string; email: string; password: string; address: string }>();
  return body.then(({ name, email, password, address }) => {
    const result = Customer.register(name, email, password, address);
    if (result.success) {
      setCookie(c, "userId", String(result.record.id), {
        httpOnly: true,
        sameSite: "Lax",
        maxAge: 86400,
        path: "/",
      });
    }
    return c.json(result);
  });
});

auth.post("/login", (c) => {
  const body = c.req.json<{ email: string; password: string }>();
  return body.then(({ email, password }) => {
    const result = User.login(email, password);
    if (result.success) {
      setCookie(c, "userId", String(result.record.id), {
        httpOnly: true,
        sameSite: "Lax",
        maxAge: 86400,
        path: "/",
      });
    }
    return c.json(result);
  });
});

auth.post("/logout", (c) => {
  deleteCookie(c, "userId", { path: "/" });
  return c.json({ success: true });
});

export default auth;