// src/app/club/perfil/page.tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { clientes } from "@/db/schema";
import { obtenerSuscripcionActual } from "@/actions/suscripcion";
import BotonCerrarSesion from "@/components/BotonCerrarSesion";
import ControlSuscripcion from "@/components/ControlSuscripcion";

export default async function PerfilPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const [socio] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.userId, session.user.id));

  const datosSuscripcion = await obtenerSuscripcionActual();

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-100">Área de Socio</h1>
        <BotonCerrarSesion />
      </div>

      <div className="rounded-lg border border-stone-600 bg-stone-800/50 p-6 space-y-4">
        <div>
          <p className="text-xl font-bold text-white">{session.user.name}</p>
          <p className="text-sm text-stone-300">{session.user.email}</p>
        </div>

        <hr className="border-stone-600" />

        <div className="space-y-1 text-sm text-stone-200">
          <p>
            <strong className="text-white">ID Usuario Auth:</strong>{" "}
            <span className="font-mono">{session.user.id}</span>
          </p>
          <p>
            <strong className="text-white">Nº Socio Club (Tabla clientes):</strong>{" "}
            <span className="font-mono text-teal-400">#{socio?.id ?? "Pendiente"}</span>
          </p>
        </div>
      </div>

      {datosSuscripcion && (
        <ControlSuscripcion
          plan={datosSuscripcion.suscripcion.plan}
          estadoInicial={datosSuscripcion.suscripcion.estado}
          pausaHastaIso={
            datosSuscripcion.suscripcion.pausaHasta
              ? datosSuscripcion.suscripcion.pausaHasta.toISOString()
              : null
          }
          mesesPausa={datosSuscripcion.suscripcion.mesesPausa}
        />
      )}
    </main>
  );
}