// src/app/api/valoraciones/route.ts
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, desc, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { clientes, valoraciones } from "@/db/schema";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const cafeSlug = searchParams.get("cafeSlug")?.trim();

  const lista = cafeSlug
    ? await db
        .select({
          id: valoraciones.id,
          cafeSlug: valoraciones.cafeSlug,
          puntuacion: valoraciones.puntuacion,
          comentario: valoraciones.comentario,
          creadoEn: valoraciones.creadoEn,
          autor: clientes.nombre,
        })
        .from(valoraciones)
        .innerJoin(clientes, eq(valoraciones.clienteId, clientes.id))
        .where(eq(valoraciones.cafeSlug, cafeSlug))
        .orderBy(desc(valoraciones.creadoEn))
    : await db
        .select({
          id: valoraciones.id,
          cafeSlug: valoraciones.cafeSlug,
          puntuacion: valoraciones.puntuacion,
          comentario: valoraciones.comentario,
          creadoEn: valoraciones.creadoEn,
          autor: clientes.nombre,
        })
        .from(valoraciones)
        .innerJoin(clientes, eq(valoraciones.clienteId, clientes.id))
        .orderBy(desc(valoraciones.creadoEn));

  return NextResponse.json({ valoraciones: lista });
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json(
      { error: "Debes iniciar sesión para valorar un café." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la petición no es un JSON válido." },
      { status: 400 }
    );
  }

  const { cafeSlug, puntuacion, comentario } = body as {
    cafeSlug?: unknown;
    puntuacion?: unknown;
    comentario?: unknown;
  };

  if (typeof cafeSlug !== "string" || cafeSlug.trim().length === 0) {
    return NextResponse.json(
      { error: "El identificador del café (cafeSlug) es obligatorio." },
      { status: 400 }
    );
  }

  if (
    typeof puntuacion !== "number" ||
    !Number.isInteger(puntuacion) ||
    puntuacion < 1 ||
    puntuacion > 5
  ) {
    return NextResponse.json(
      { error: "La puntuación debe ser un número entero entre 1 y 5." },
      { status: 400 }
    );
  }

  const comentarioLimpio =
    typeof comentario === "string" ? comentario.trim().slice(0, 500) : "";

  const [cliente] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.userId, session.user.id))
    .limit(1);

  if (!cliente) {
    return NextResponse.json(
      { error: "No se encontró la ficha de socio asociada." },
      { status: 404 }
    );
  }

  const [nuevaValoracion] = await db
    .insert(valoraciones)
    .values({
      clienteId: cliente.id,
      cafeSlug: cafeSlug.trim(),
      puntuacion,
      comentario: comentarioLimpio,
      creadoEn: new Date(),
    })
    .returning();

  return NextResponse.json({ valoracion: nuevaValoracion }, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json(
      { error: "No autorizado." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const idParam = searchParams.get("id");
  const valoracionId = Number(idParam);

  if (!idParam || !Number.isInteger(valoracionId) || valoracionId <= 0) {
    return NextResponse.json(
      { error: "El parámetro 'id' debe ser un entero positivo." },
      { status: 400 }
    );
  }

  const [cliente] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.userId, session.user.id))
    .limit(1);

  if (!cliente) {
    return NextResponse.json(
      { error: "Ficha de socio no encontrada." },
      { status: 404 }
    );
  }

  // Solo permite borrar valoraciones del propio usuario (o con cabecera de admin configurada en env)
  const adminTokenEnv = process.env.ADMIN_TOKEN;
  const authHeader = request.headers.get("x-admin-token");
  const esAdmin = Boolean(adminTokenEnv && authHeader === adminTokenEnv);

  const eliminadas = esAdmin
    ? await db
        .delete(valoraciones)
        .where(eq(valoraciones.id, valoracionId))
        .returning()
    : await db
        .delete(valoraciones)
        .where(
          and(
            eq(valoraciones.id, valoracionId),
            eq(valoraciones.clienteId, cliente.id)
          )
        )
        .returning();

  if (eliminadas.length === 0) {
    return NextResponse.json(
      { error: "Valoración no encontrada o sin permisos para eliminarla." },
      { status: 404 }
    );
  }

  return NextResponse.json({ eliminada: true, id: valoracionId });
}