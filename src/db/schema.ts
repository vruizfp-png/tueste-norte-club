// src/db/schema.ts
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema";

// Tu tabla de clientes del club existente (enlazada con better-auth mediante userId)
export const clientes = sqliteTable("clientes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nombre: text("nombre").notNull(),
  email: text("email").notNull().unique(),
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
});

// Reexportamos todas las tablas de autenticación para Drizzle
export * from "./auth-schema";