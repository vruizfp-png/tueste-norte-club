// src/app/club/perfil/page.tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { clientes } from "@/db/schema";
import LogoutButton from "@/components/LogoutButton"; // Crearemos este botoncito auxiliar de cliente

export default async function PerfilPage() {
  // Comprobamos la sesión directamente en el servidor de forma segura
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Si no hay sesión, redirigimos inmediatamente en el servidor (cero parpadeos)
  if (!session) {
    redirect("/login");
  }

  // Buscamos el cliente vinculado en la base de datos
  const cliente = await db.query.clientes.findFirst({
    where: eq(clientes.userId, session.user.id),
  });

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">Área de Socio</h1>
        <LogoutButton />
      </div>

      <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <p className="text-lg font-semibold text-stone-900">{session.user.name}</p>
        <p className="text-sm text-stone-600">{session.user.email}</p>
        
        <div className="mt-4 border-t border-stone-100 pt-4 text-sm text-stone-700 space-y-1">
          <p>
            <strong>ID Usuario Auth:</strong> <span className="font-mono text-xs text-stone-500">{session.user.id}</span>
          </p>
          <p>
            <strong>Nº Socio Club (Tabla clientes):</strong>{" "}
            {cliente ? (
              <span className="font-semibold text-amber-900">#{cliente.id}</span>
            ) : (
              <span className="text-amber-600">Pendiente de vincular</span>
            )}
          </p>
        </div>
      </div>
    </main>
  );
}