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
	target: "node12",
	format: "cjs",
	logOverride: { "empty-import-meta": "silent" },
	plugins: [
		{
			name: "cjs-import-meta",
			setup({ onLoad }) {
				const fs = require("fs");
				const url = require("url");
				onLoad({ filter: /()/, namespace: "file" }, (args) => {
					let code = fs.readFileSync(args.path, "utf8");
					code = code.replaceAll(
						"dirname(fileURLToPath(import.meta.url))",
						"__dirname",
					);
					return { contents: code, loader: "default" };
				});
			},
		},
	],
});

cpSync("../client/dist", "dist/public", { recursive: true });
cpSync(require.resolve("sql.js/dist/sql-wasm.wasm"), "dist/sql-wasm.wasm");
cpSync("drizzle", "dist/drizzle", { recursive: true });

console.log("Server built to dist/");
