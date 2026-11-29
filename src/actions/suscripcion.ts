// src/actions/suscripcion.ts
"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { clientes, suscripciones } from "@/db/schema";

export interface FormState {
  mensaje: string;
  exito: boolean;
}

export type SuscripcionActionState = FormState;

export async function suscribirClub(
  _prevState: FormState | unknown,
  formData: FormData
): Promise<FormState> {
  const email = formData.get("email") as string;
  const cafeFavorito = formData.get("cafeFavorito") as string;

  if (!email || !email.includes("@")) {
    return {
      mensaje: "Por favor, introduce un correo electrónico válido.",
      exito: false,
    };
  }

  await new Promise((resolve) => setTimeout(resolve, 800));

  return {
    mensaje: `¡Suscripción completada! Te enviaremos tu selección de ${cafeFavorito || "café de especialidad"} a ${email}.`,
    exito: true,
  };
}

const DURACIONES_PERMITIDAS = [1, 2, 3] as const;

function sumarMeses(fecha: Date, meses: number): Date {
  const resultado = new Date(fecha);
  resultado.setMonth(resultado.getMonth() + meses);
  return resultado;
}

/**
 * Obtiene la suscripción del usuario autenticado (creándola activa si aún no existe)
 * y la reactiva automáticamente si su periodo de pausa ya ha vencido.
 */
export async function obtenerSuscripcionActual() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  let [cliente] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.userId, session.user.id))
    .limit(1);

  if (!cliente) {
    [cliente] = await db
      .insert(clientes)
      .values({
        userId: session.user.id,
        nombre: session.user.name,
        email: session.user.email,
      })
      .returning();
  }

  let [suscripcion] = await db
    .select()
    .from(suscripciones)
    .where(eq(suscripciones.clienteId, cliente.id))
    .limit(1);

  if (!suscripcion) {
    [suscripcion] = await db
      .insert(suscripciones)
      .values({
        clienteId: cliente.id,
        plan: "Mensual Selección",
        estado: "activa",
      })
      .returning();
  }

  if (
    suscripcion.estado === "pausada" &&
    suscripcion.pausaHasta &&
    suscripcion.pausaHasta <= new Date()
  ) {
    [suscripcion] = await db
      .update(suscripciones)
      .set({
        estado: "activa",
        pausadaDesde: null,
        pausaHasta: null,
        mesesPausa: null,
      })
      .where(eq(suscripciones.id, suscripcion.id))
      .returning();
  }

  return { cliente, suscripcion };
}

export async function pausarSuscripcion(
  _prevState: SuscripcionActionState,
  formData: FormData
): Promise<SuscripcionActionState> {
  const datos = await obtenerSuscripcionActual();

  if (!datos) {
    return {
      mensaje: "No autorizado (401). Debes iniciar sesión para pausar tu suscripción.",
      exito: false,
    };
  }

  const rawMeses = formData.get("meses");
  const meses = Number(rawMeses);

  if (
    rawMeses === null ||
    rawMeses === "" ||
    !Number.isInteger(meses) ||
    !DURACIONES_PERMITIDAS.includes(meses as (typeof DURACIONES_PERMITIDAS)[number])
  ) {
    return {
      mensaje: "Error de validación (400): elige una duración válida de 1, 2 o 3 meses.",
      exito: false,
    };
  }

  if (datos.suscripcion.estado === "pausada") {
    return {
      mensaje: "Tu suscripción ya se encuentra pausada actualmente.",
      exito: false,
    };
  }

  const ahora = new Date();
  const pausaHasta = sumarMeses(ahora, meses);

  await db
    .update(suscripciones)
    .set({
      estado: "pausada",
      pausadaDesde: ahora,
      pausaHasta,
      mesesPausa: meses,
    })
    .where(eq(suscripciones.id, datos.suscripcion.id));

  revalidatePath("/club/perfil");

  return {
    mensaje: `Suscripción pausada durante ${meses} ${meses === 1 ? "mes" : "meses"} (hasta el ${pausaHasta.toLocaleDateString("es-ES")}).`,
    exito: true,
  };
}

export async function reanudarSuscripcion(
  _prevState: SuscripcionActionState
): Promise<SuscripcionActionState> {
  const datos = await obtenerSuscripcionActual();

  if (!datos) {
    return {
      mensaje: "No autorizado (401). Debes iniciar sesión para reanudar tu suscripción.",
      exito: false,
    };
  }

  if (datos.suscripcion.estado !== "pausada") {
    return {
      mensaje: "Tu suscripción ya está activa.",
      exito: false,
    };
  }

  await db
    .update(suscripciones)
    .set({
      estado: "activa",
      pausadaDesde: null,
      pausaHasta: null,
      mesesPausa: null,
    })
    .where(eq(suscripciones.id, datos.suscripcion.id));

  revalidatePath("/club/perfil");

  return {
    mensaje: "Suscripción reactivada. Volverás a recibir tu envío en el próximo ciclo.",
    exito: true,
  };
}