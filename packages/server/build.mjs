import { build } from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/public", { recursive: true });

	await build({
		entryPoints: ["src/index.ts"],
		outdir: "dist",
		outExtension: { ".js": ".cjs" },
		bundle: true,
		platform: "node",
		target: "node22",
		format: "cjs",
		logOverride: { "empty-import-meta": "silent" },
	});

cpSync("../client/dist", "dist/public", { recursive: true });
cpSync(require.resolve("sql.js/dist/sql-wasm.wasm"), "dist/sql-wasm.wasm");
cpSync("drizzle", "dist/drizzle", { recursive: true });

console.log("Server built to dist/");
