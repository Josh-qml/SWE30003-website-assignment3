import initSqlJs from "sql.js";
import { drizzle } from "drizzle-orm/sql-js";
import * as schema from "./schema";

const SQL = await initSqlJs();
const sqlite = new SQL.Database();
export const db = drizzle(sqlite, { schema });