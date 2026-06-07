import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "@hono/node-server/serve-static";
import { existsSync } from "node:fs";
import authRoutes from "./routes/auth.js";
import bookRoutes from "./routes/books.js";
import cartRoutes from "./routes/cart.js";
import orderRoutes from "./routes/orders.js";
import adminRoutes from "./routes/admin.js";
import shipmentRoutes from "./routes/shipments.js";
import { dbReady } from "./db/index.js";
import { DB_PATH, STATIC_ROOT, isDev } from "./paths.js";

async function main() {
	await dbReady;

	if (!existsSync(DB_PATH)) {
		console.log("No database found, seeding...");
		const { seed } = await import("./seed.js");
		seed();
	}

	const app = new Hono();

	app.onError((err, c) => {
		console.error(err);
		return c.json({ success: false, error: "Internal server error" }, 500);
	});

	app.use("/api/*", cors());

	app.get("/api/health", (c) => c.json({ ok: true }));

	app.route("/api/auth", authRoutes);
	app.route("/api/books", bookRoutes);
	app.route("/api/cart", cartRoutes);
	app.route("/api/orders", orderRoutes);
	app.route("/api/admin", adminRoutes);
	app.route("/api/shipments", shipmentRoutes);

	if (!isDev) {
		app.use(
			"/assets/*",
			serveStatic({
				root: STATIC_ROOT,
				onFound(_, c) {
					c.header("Cache-Control", "immutable, max-age=31536000");
				},
			}),
		);
		app.use("/assets/*", async (c) => c.notFound());

		app.use(
			"/*",
			serveStatic({
				root: STATIC_ROOT,
			}),
		);
		app.get("*", serveStatic({ root: STATIC_ROOT, path: "index.html" }));
	}

	const port = Number(process.env.PORT) || 3001;
	console.log(`Server running on http://localhost:${port}`);
	serve({ fetch: app.fetch, port });
}

main();
