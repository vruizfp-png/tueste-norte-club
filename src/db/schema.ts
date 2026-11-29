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

// Suscripciones de los socios del club
export const suscripciones = sqliteTable("suscripciones", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  clienteId: integer("cliente_id")
    .notNull()
    .unique()
    .references(() => clientes.id, { onDelete: "cascade" }),
  plan: text("plan").notNull().default("Mensual Selección"),
  estado: text("estado", { enum: ["activa", "pausada"] })
    .notNull()
    .default("activa"),
  pausadaDesde: integer("pausada_desde", { mode: "timestamp" }),
  pausaHasta: integer("pausa_hasta", { mode: "timestamp" }),
  mesesPausa: integer("meses_pausa"),
});

// Valoraciones de cafés de los socios
export const valoraciones = sqliteTable("valoraciones", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  clienteId: integer("cliente_id")
    .notNull()
    .references(() => clientes.id, { onDelete: "cascade" }),
  cafeSlug: text("cafe_slug").notNull(),
  puntuacion: integer("puntuacion").notNull(),
  comentario: text("comentario").notNull().default(""),
  creadoEn: integer("creado_en", { mode: "timestamp" }).notNull(),
});

// Reexportamos todas las tablas de autenticación para Drizzle
export * from "./auth-schema";