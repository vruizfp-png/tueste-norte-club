// src/components/ControlSuscripcion.tsx
"use client";

import { useActionState, useState } from "react";
import {
  pausarSuscripcion,
  reanudarSuscripcion,
  type SuscripcionActionState,
} from "@/actions/suscripcion";

interface ControlSuscripcionProps {
  plan: string;
  estadoInicial: "activa" | "pausada";
  pausaHastaIso: string | null;
  mesesPausa: number | null;
}

const estadoInicialAccion: SuscripcionActionState = {
  mensaje: "",
  exito: false,
};

export default function ControlSuscripcion({
  plan,
  estadoInicial,
  pausaHastaIso,
  mesesPausa,
}: ControlSuscripcionProps) {
  const [meses, setMeses] = useState<string>("1");

  const [statePausar, formActionPausar, isPausando] = useActionState(
    pausarSuscripcion,
    estadoInicialAccion
  );

  const [stateReanudar, formActionReanudar, isReanudando] = useActionState(
    reanudarSuscripcion,
    estadoInicialAccion
  );

  const fechaReactivacion = pausaHastaIso
    ? new Date(pausaHastaIso).toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null;

  const avisoActivo = stateReanudar.mensaje ? stateReanudar : statePausar;

  return (
    <section className="rounded-lg border border-stone-600 bg-stone-800/50 p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white">Suscripción: {plan}</h2>
          <p className="text-xs text-stone-400">
            Las pausas se aplican a partir del próximo ciclo de envío pendiente.
          </p>
        </div>

        {estadoInicial === "pausada" ? (
          <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
            Pausada
          </span>
        ) : (
          <span className="rounded-full border border-teal-500/40 bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300">
            Activa
          </span>
        )}
      </div>

      {estadoInicial === "pausada" ? (
        <div className="rounded-md border border-amber-500/30 bg-stone-900/70 p-4 space-y-3">
          <div className="text-sm text-stone-200 space-y-1">
            <p>
              <strong className="text-white">Duración elegida:</strong>{" "}
              {mesesPausa ? `${mesesPausa} ${mesesPausa === 1 ? "mes" : "meses"}` : "Temporal"}
            </p>
            <p>
              <strong className="text-white">Reactivación estimada:</strong>{" "}
              <span className="font-mono text-amber-300">
                {fechaReactivacion ?? "Próximo ciclo"}
              </span>
            </p>
            <p className="text-xs text-stone-400">
              No se realizarán nuevos cargos ni envíos mensuales mientras esté pausada. Se reactivará automáticamente al cumplirse el plazo o antes si pulsas reanudar.
            </p>
          </div>

          <form action={formActionReanudar}>
            <button
              type="submit"
              disabled={isReanudando}
              className="rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-50"
            >
              {isReanudando ? "Reactivando..." : "Reanudar suscripción ahora"}
            </button>
          </form>
        </div>
      ) : (
        <form action={formActionPausar} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="meses-pausa"
              className="block text-sm font-medium text-stone-200"
            >
              Pausar temporalmente durante:
            </label>
            <select
              id="meses-pausa"
              name="meses"
              value={meses}
              onChange={(e) => setMeses(e.target.value)}
              className="w-full rounded-md border border-stone-600 bg-stone-900 px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none sm:w-64"
            >
              <option value="1">1 mes</option>
              <option value="2">2 meses</option>
              <option value="3">3 meses</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isPausando}
            className="rounded-md bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-500 disabled:opacity-50"
          >
            {isPausando ? "Pausando..." : "Pausar suscripción"}
          </button>
        </form>
      )}

      {avisoActivo.mensaje && (
        <p
          role="status"
          className={`rounded-md border px-3 py-2 text-sm ${
            avisoActivo.exito
              ? "border-teal-500/40 bg-teal-500/10 text-teal-200"
              : "border-red-500/40 bg-red-500/10 text-red-200"
          }`}
        >
          {avisoActivo.mensaje}
        </p>
      )}
    </section>
  );
}