import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "@hono/node-server/serve-static";
import { existsSync } from "node:fs";

const isProd = existsSync("./dist/public/index.html");
const staticRoot = isProd ? "./dist/public" : "./public";

const app = new Hono();

app.use("/api/*", cors());

app.get("/api/health", (c) => c.json({ ok: true }));

// Handle the assets directory differently, if not found don't fall back to the index.html
// Also cache because the asset files have a hash
app.use(
	"/assets/*",
	serveStatic({
		root: staticRoot,
		onFound(_, c) {
			c.header("Cache-Control", "immutable, max-age=31536000");
		},
	}),
);
app.use("/assets/*", async (c) => c.notFound());

app.use(
	"/*",
	serveStatic({
		root: staticRoot,
	}),
);
app.get("*", serveStatic({ root: staticRoot, path: "index.html" }));

const port = Number(process.env.PORT) || 3001;
console.log(`Server running on http://localhost:${port}`);
serve({ fetch: app.fetch, port });
