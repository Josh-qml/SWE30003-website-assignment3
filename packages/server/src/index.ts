import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "@hono/node-server/serve-static";

const app = new Hono();

app.use("/api/*", cors());

app.use("/*", serveStatic({ root: "./public" }));
app.get("*", serveStatic({ root: "./public", path: "index.html" }));

app.get("/api/health", (c) => c.json({ ok: true }));

const port = Number(process.env.PORT) || 3001;
console.log(`Server running on http://localhost:${port}`);
serve({ fetch: app.fetch, port });
