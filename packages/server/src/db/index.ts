import initSqlJs, { type Database } from "sql.js";
import { drizzle } from "drizzle-orm/sql-js";
import { migrate } from "drizzle-orm/sql-js/migrator";
import * as schema from "./schema";
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { DB_PATH, MIGRATIONS_PATH, WASM_PATH, isDev } from "../paths.js";

let SQL: Awaited<ReturnType<typeof initSqlJs>>;
let sqlite: Database;
export let db: ReturnType<typeof drizzle>;

export const dbReady = initSqlJs({
	locateFile: isDev ? undefined : () => WASM_PATH,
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