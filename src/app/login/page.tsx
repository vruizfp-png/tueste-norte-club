// src/app/login/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Estados para el Captcha visual en pantalla
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Generar números aleatorios para la verificación humana al cargar la página
  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    setNum1(Math.floor(Math.random() * 10) + 1);
    setNum2(Math.floor(Math.random() * 10) + 1);
    setUserAnswer("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validar el captcha antes de procesar el login
    if (parseInt(userAnswer) !== num1 + num2) {
      setError("Verificación incorrecta: por favor, resuelve la suma para demostrar que eres humano.");
      generateCaptcha();
      return;
    }

    setLoading(true);

    const { error } = await authClient.signIn.email({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message || "Correo o contraseña incorrectos.");
      generateCaptcha();
      return;
    }

    router.push("/club/perfil");
    router.refresh();
  };

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="mb-2 text-2xl font-bold text-stone-900">Acceso Socios</h1>
      <p className="mb-6 text-sm text-stone-600">
        Introduce tus credenciales y resuelve la verificación para entrar.
      </p>

      {error && (
        <div className="mb-4 rounded border border-red-400 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            Correo electrónico
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border border-stone-300 px-3 py-2 text-stone-900"
            placeholder="ana@ejemplo.com"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            Contraseña
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border border-stone-300 px-3 py-2 text-stone-900"
            placeholder="••••••••"
          />
        </div>

        {/* Verificación humana en pantalla (Captcha de suma) */}
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Verificación de seguridad (Anti-bots)
          </label>
          <div className="flex items-center gap-3">
            <span className="rounded bg-stone-200 px-3 py-1.5 font-mono font-bold text-stone-800">
              {num1} + {num2} = ?
            </span>
            <input
              type="number"
              required
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              className="w-24 rounded border border-stone-300 px-3 py-1.5 text-center font-mono text-stone-900"
              placeholder="Resultado"
            />
            <button
              type="button"
              onClick={generateCaptcha}
              className="text-xs text-amber-900 hover:underline"
            >
              Cambiar
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-stone-900 py-2.5 font-medium text-white hover:bg-stone-700 disabled:opacity-50 transition"
        >
          {loading ? "Comprobando..." : "Iniciar sesión"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/registro" className="font-medium text-amber-900 underline">
          Regístrate aquí
        </Link>
      </p>
    </main>
  );
}