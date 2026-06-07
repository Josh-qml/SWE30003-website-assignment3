import initSqlJs, { type Database } from "sql.js";
import { drizzle } from "drizzle-orm/sql-js";
import { migrate } from "drizzle-orm/sql-js/migrator";
import * as schema from "./schema";
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

declare const __dirname: string;

const __dir = typeof __dirname !== "undefined" ? __dirname : dirname(fileURLToPath(import.meta.url));
const WASM_PATH = join(__dir, "sql-wasm.wasm");
const isBuilt = existsSync(WASM_PATH);

const rootDir = isBuilt ? join(__dir, "..") : process.cwd();
export const DB_PATH = join(rootDir, "data.db");
const MIGRATIONS_PATH = join(rootDir, "drizzle");

let SQL: Awaited<ReturnType<typeof initSqlJs>>;
let sqlite: Database;
export let db: ReturnType<typeof drizzle>;

export const dbReady = initSqlJs({
	locateFile: isBuilt ? () => WASM_PATH : undefined,
}).then((result) => {
	SQL = result;
	sqlite = loadDb(SQL);
	db = drizzle(sqlite, { schema });
	migrate(db, { migrationsFolder: MIGRATIONS_PATH });
});

function loadDb(sql: typeof SQL) {
	if (existsSync(DB_PATH)) {
		const buffer = readFileSync(DB_PATH);
		return new sql.Database(buffer);
	}
	return new sql.Database();
}

export function saveDb() {
	const data = sqlite.export();
	const dir = dirname(DB_PATH);
	if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
	writeFileSync(DB_PATH, data);
}

process.on("beforeExit", saveDb);
