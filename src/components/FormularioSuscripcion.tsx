// src/components/FormularioSuscripcion.tsx
'use client';

import { useActionState } from 'react';
import { suscribirClub, FormState } from '@/actions/suscripcion';

const estadoInicial: FormState = { mensaje: '', exito: false };

export default function FormularioSuscripcion() {
  const [estado, accionFormulario, estaPendiente] = useActionState(
    suscribirClub,
    estadoInicial
  );

  return (
    <section className="mt-12 rounded-xl border border-stone-200 bg-stone-50 p-6 shadow-sm">
      <h2 className="text-xl font-bold text-gray-900 mb-2">
        Únete al Club Tueste Norte
      </h2>
      <p className="text-sm text-gray-600 mb-4">
        Recibe cada mes nuestra selección de café recién tostado en tu domicilio.
      </p>

      <form action={accionFormulario} className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          name="email"
          required
          placeholder="tu@email.com"
          className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
        />

        <input
          type="text"
          name="cafeFavorito"
          placeholder="Tu variedad o tueste favorito (opcional)"
          className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm text-gray-900 focus:border-teal-600 focus:outline-none"
        />

        <button
          type="submit"
          disabled={estaPendiente}
          className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-600 disabled:opacity-50"
        >
          {estaPendiente ? 'Enviando...' : 'Suscribirme'}
        </button>
      </form>

      {estado.mensaje && (
        <p
          className={`mt-3 rounded-lg border px-3 py-2 text-sm ${
            estado.exito
              ? 'border-teal-200 bg-teal-50 text-teal-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {estado.mensaje}
        </p>
      )}
    </section>
  );
}