// src/app/cafes/[slug]/page.tsx
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cafes } from '@/data/cafes';
import ValoracionesCafe from '@/components/ValoracionesCafe';

interface DetalleCafePageProps {
  params: Promise<{ slug: string }>;
}

export default async function DetalleCafePage({ params }: DetalleCafePageProps) {
  const { slug } = await params;
  const cafe = cafes.find((item) => item.slug === slug);

  if (!cafe) {
    notFound();
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <Link
        href="/cafes"
        className="inline-block text-sm font-medium text-teal-700 hover:underline mb-6"
      >
        ← Volver al catálogo
      </Link>

      <article className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-700">{cafe.origen}</p>
            <h1 className="text-3xl font-extrabold text-gray-900">{cafe.nombre}</h1>
          </div>
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold uppercase text-gray-700">
            Tueste {cafe.tueste}
          </span>
        </div>

        <p className="text-gray-700">
          <span className="font-semibold text-gray-900">Notas de cata:</span> {cafe.notas}
        </p>

        <p className="text-2xl font-bold text-gray-900">{cafe.precio.toFixed(2)} €</p>
      </article>

      <ValoracionesCafe cafeSlugInicial={cafe.slug} ocultarSelector />
    </main>
  );
}