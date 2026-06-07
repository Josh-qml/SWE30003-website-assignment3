import { createMiddleware } from "hono/factory";
import { getCookie } from "hono/cookie";
import { User } from "../models/user.js";

export type AuthEnv = {
  Variables: {
    userId: number;
    userRole: "customer" | "admin";
  };
};

export const sessionAuth = createMiddleware<AuthEnv>(async (c, next) => {
  const userId = Number(getCookie(c, "userId"));
  if (!userId) return c.json({ success: false, error: "Unauthorized" }, 401);

  const user = User.findUserById(userId);
  if (!user) return c.json({ success: false, error: "Unauthorized" }, 401);

  c.set("userId", user.id);
  c.set("userRole", user.role);
  await next();
});

export const adminOnly = createMiddleware<AuthEnv>(async (c, next) => {
  if (c.get("userRole") !== "admin") {
    return c.json({ success: false, error: "Admin access required" }, 403);
  }
  await next();
});