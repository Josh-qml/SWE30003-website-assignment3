import initSqlJs from "sql.js";
import { drizzle } from "drizzle-orm/sql-js";
import * as schema from "./schema";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const wasmPath = join(__dirname, "sql-wasm.wasm");

const SQL = await initSqlJs({ locateFile: () => wasmPath });
const sqlite = new SQL.Database();
export const db = drizzle(sqlite, { schema });