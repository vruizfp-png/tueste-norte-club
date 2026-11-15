// src/db/index.ts
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema";

// Guardamos el archivo SQLite directamente en la raíz del proyecto
const sqlite = new Database("sqlite.db");
export const db = drizzle(sqlite, { schema });