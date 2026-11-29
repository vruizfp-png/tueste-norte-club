// src/components/ValoracionesCafe.tsx
"use client";

import { useEffect, useState, type FormEvent } from "react";

interface ValoracionItem {
  id: number;
  cafeSlug: string;
  puntuacion: number;
  comentario: string;
  creadoEn: string;
  autor: string;
}

export default function ValoracionesCafe({ cafeSlug }: { cafeSlug: string }) {
  const [lista, setLista] = useState<ValoracionItem[]>([]);
  const [puntuacion, setPuntuacion] = useState<number>(5);
  const [comentario, setComentario] = useState<string>("");
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState<boolean>(false);

  async function cargarValoraciones() {
    const res = await fetch(
      `/api/valoraciones?cafeSlug=${encodeURIComponent(cafeSlug)}`
    );
    if (res.ok) {
      const data = await res.json();
      setLista(data.valoraciones ?? []);
    }
  }

  useEffect(() => {
    cargarValoraciones();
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
        await cargarValoraciones();
      }
    } catch {
      setError("Error de red al enviar la valoración.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="rounded-lg border border-stone-600 bg-stone-800/50 p-6 space-y-5">
      <h2 className="text-lg font-bold text-white">Valoraciones del café</h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="puntuacion" className="text-sm text-stone-200">
            Puntuación (1-5):
          </label>
          <select
            id="puntuacion"
            value={puntuacion}
            onChange={(e) => setPuntuacion(Number(e.target.value))}
            className="rounded-md border border-stone-600 bg-stone-900 px-3 py-1.5 text-sm text-white"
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
          placeholder="Notas de cata, aroma o preparación (opcional)..."
          className="w-full rounded-md border border-stone-600 bg-stone-900 p-3 text-sm text-white placeholder:text-stone-400"
        />

        <button
          type="submit"
          disabled={enviando}
          className="rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500 disabled:opacity-50"
        >
          {enviando ? "Publicando..." : "Enviar valoración"}
        </button>
      </form>

      {mensaje && (
        <p className="rounded-md border border-teal-500/40 bg-teal-500/10 px-3 py-2 text-sm text-teal-200">
          {mensaje}
        </p>
      )}
      {error && (
        <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}

      <ul className="space-y-3 divide-y divide-stone-700">
        {lista.length === 0 ? (
          <li className="pt-2 text-sm text-stone-400">
            Aún no hay valoraciones para este café.
          </li>
        ) : (
          lista.map((item) => (
            <li key={item.id} className="pt-3 text-sm">
              <div className="flex items-center justify-between text-stone-200">
                <span className="font-semibold text-white">{item.autor}</span>
                <span className="font-mono text-amber-300">{item.puntuacion}/5</span>
              </div>
              {item.comentario && (
                <p className="mt-1 text-stone-300">{item.comentario}</p>
              )}
            </li>
          ))
        )}
      </ul>
    </section>
  );
}