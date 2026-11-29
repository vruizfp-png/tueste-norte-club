// src/components/ValoracionesCafe.tsx
"use client";

import { useEffect, useState, type FormEvent } from "react";

interface CafeOption {
  slug?: string;
  id?: string | number;
  nombre: string;
}

interface ValoracionItem {
  id: number;
  cafeSlug: string;
  puntuacion: number;
  comentario: string;
  creadoEn: string;
  autor: string;
}

interface ValoracionesCafeProps {
  cafes?: CafeOption[];
  cafeSlugInicial?: string;
}

export default function ValoracionesCafe({
  cafes = [],
  cafeSlugInicial,
}: ValoracionesCafeProps) {
  const opciones = cafes.map((c) => ({
    slug: String(c.slug ?? c.id ?? c.nombre),
    nombre: c.nombre,
  }));

  const [cafeSlug, setCafeSlug] = useState<string>(
    cafeSlugInicial ?? opciones[0]?.slug ?? "general"
  );
  const [lista, setLista] = useState<ValoracionItem[]>([]);
  const [puntuacion, setPuntuacion] = useState<number>(5);
  const [comentario, setComentario] = useState<string>("");
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState<boolean>(false);

  async function cargarValoraciones(slugActual: string) {
    const res = await fetch(
      `/api/valoraciones?cafeSlug=${encodeURIComponent(slugActual)}`
    );
    if (res.ok) {
      const data = await res.json();
      setLista(data.valoraciones ?? []);
    }
  }

  useEffect(() => {
    cargarValoraciones(cafeSlug);
  }, [cafeSlug]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMensaje(null);
    setError(null);
    setEnviando(true);

    try {
      const res = await fetch("/api/valoraciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cafeSlug, puntuacion, comentario }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "No se pudo guardar la valoración.");
      } else {
        setMensaje("Valoración publicada correctamente.");
        setComentario("");
        setPuntuacion(5);
        await cargarValoraciones(cafeSlug);
      }
    } catch {
      setError("Error de red al enviar la valoración.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="mt-12 rounded-xl border border-stone-200 bg-white p-6 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Valoraciones de nuestros socios
          </h2>
          <p className="text-sm text-gray-600">
            Comparte tus notas de cata o consulta las opiniones de cada origen.
          </p>
        </div>

        {opciones.length > 0 && (
          <div className="flex items-center gap-2">
            <label htmlFor="selector-cafe" className="text-sm font-medium text-gray-700">
              Café:
            </label>
            <select
              id="selector-cafe"
              value={cafeSlug}
              onChange={(e) => setCafeSlug(e.target.value)}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
            >
              {opciones.map((op) => (
                <option key={op.slug} value={op.slug}>
                  {op.nombre}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="puntuacion" className="text-sm font-medium text-gray-700">
            Puntuación:
          </label>
          <select
            id="puntuacion"
            value={puntuacion}
            onChange={(e) => setPuntuacion(Number(e.target.value))}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "estrella" : "estrellas"}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={3}
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          placeholder="Notas de cata, aroma o método de preparación (opcional)..."
          className="w-full rounded-lg border border-stone-300 bg-white p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-600 focus:outline-none"
        />

        <button
          type="submit"
          disabled={enviando}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-600 disabled:opacity-50"
        >
          {enviando ? "Publicando..." : "Publicar valoración"}
        </button>
      </form>

      {mensaje && (
        <p className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-800">
          {mensaje}
        </p>
      )}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <ul className="divide-y divide-stone-200">
        {lista.length === 0 ? (
          <li className="pt-3 text-sm text-gray-500">
            Aún no hay valoraciones para este café. ¡Sé el primero en opinar!
          </li>
        ) : (
          lista.map((item) => (
            <li key={item.id} className="py-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-900">{item.autor}</span>
                <span className="font-mono font-semibold text-amber-600">
                  {item.puntuacion}/5
                </span>
              </div>
              {item.comentario && (
                <p className="mt-1 text-gray-700">{item.comentario}</p>
              )}
            </li>
          ))
        )}
      </ul>
    </section>
  );
}