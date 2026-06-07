import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

// In the CJS bundle, the build plugin replaces
// `dirname(fileURLToPath(import.meta.url))` with `__dirname`
const __dir = dirname(fileURLToPath(import.meta.url));

const isDev = __dir.includes("src");

export { isDev as isDev };

export const ROOT_DIR = isDev ? join(__dir, "..") : __dir;

export const DB_PATH = join(ROOT_DIR, "data.db");
export const MIGRATIONS_PATH = join(ROOT_DIR, "drizzle");
export const WASM_PATH = isDev
	? join(ROOT_DIR, "node_modules/sql.js/dist/sql-wasm.wasm")
	: join(__dir, "sql-wasm.wasm");
export const STATIC_ROOT = isDev
	? join(ROOT_DIR, "../client/dist")
	: join(ROOT_DIR, "public");