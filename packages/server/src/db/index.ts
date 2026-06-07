import initSqlJs from "sql.js";
import { drizzle } from "drizzle-orm/sql-js";
import { migrate } from "drizzle-orm/sql-js/migrator";
import * as schema from "./schema";
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WASM_PATH = join(__dirname, "sql-wasm.wasm");
const isBuilt = existsSync(WASM_PATH);

const rootDir = isBuilt ? join(__dirname, "..") : process.cwd();
export const DB_PATH = join(rootDir, "data.db");
const MIGRATIONS_PATH = join(rootDir, "drizzle");

const SQL = await initSqlJs({
	locateFile: isBuilt ? () => WASM_PATH : undefined,
});

function loadDb() {
	if (existsSync(DB_PATH)) {
		const buffer = readFileSync(DB_PATH);
		return new SQL.Database(buffer);
	}
	return new SQL.Database();
}

const sqlite = loadDb();
export const db = drizzle(sqlite, { schema });

migrate(db, { migrationsFolder: MIGRATIONS_PATH });

export function saveDb() {
	const data = sqlite.export();
	const dir = dirname(DB_PATH);
	if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
	writeFileSync(DB_PATH, data);
}

process.on("beforeExit", saveDb);
