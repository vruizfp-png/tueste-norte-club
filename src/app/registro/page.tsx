// src/app/registro/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    setNum1(Math.floor(Math.random() * 10) + 1);
    setNum2(Math.floor(Math.random() * 10) + 1);
    setUserAnswer("");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (Number(userAnswer.trim()) !== num1 + num2) {
      setError(`Verificación incorrecta: ${num1} + ${num2} no es ${userAnswer}. Inténtalo de nuevo.`);
      generateCaptcha();
      return;
    }

    setLoading(true);

    try {
      const res = await authClient.signUp.email({
        email: email.trim(),
        password,
        name: name.trim(),
      });

      if (res.error) {
        setError(res.error.message || "Error al crear la cuenta en el servidor.");
        generateCaptcha();
        setLoading(false);
        return;
      }

      router.push("/club/perfil");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor de autenticación.");
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="mb-2 text-2xl font-bold text-stone-100">Únete a Club Tueste Norte</h1>
      <p className="mb-6 text-sm text-stone-400">
        Crea tu cuenta de socio completando los datos y la verificación.
      </p>

      {error && (
        <div className="mb-4 rounded border border-red-500 bg-red-950/50 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} autoComplete="off" className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-200">
            Nombre completo
          </label>
          <input
            type="text"
            name="name-register"
            autoComplete="off"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded border border-stone-600 bg-stone-800 px-3 py-2 text-white placeholder-stone-400 focus:border-teal-400 focus:outline-none"
            placeholder="Ej. Ana García"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-200">
            Correo electrónico
          </label>
          <input
            type="email"
            name="email-register"
            autoComplete="off"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border border-stone-600 bg-stone-800 px-3 py-2 text-white placeholder-stone-400 focus:border-teal-400 focus:outline-none"
            placeholder="ana@ejemplo.com"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-200">
            Contraseña (mínimo 8 caracteres)
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password-register"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-stone-600 bg-stone-800 py-2 pl-3 pr-10 text-white placeholder-stone-400 focus:border-teal-400 focus:outline-none"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400 hover:text-white"
              title={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-stone-600 bg-stone-800/50 p-4">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-300">
            Verificación de seguridad (Anti-bots)
          </label>
          <div className="flex items-center gap-3">
            <span className="rounded bg-stone-700 px-3 py-1.5 font-mono font-bold text-white">
              {num1} + {num2} = ?
            </span>
            <input
              type="text"
              inputMode="numeric"
              required
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value.replace(/\D/g, ""))}
              className="w-24 rounded border border-stone-600 bg-stone-900 px-3 py-1.5 text-center font-mono text-white focus:border-teal-400 focus:outline-none"
              placeholder="Resultado"
            />
            <button
              type="button"
              onClick={generateCaptcha}
              className="text-xs text-teal-400 hover:underline"
            >
              Cambiar
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-teal-600 py-2.5 font-medium text-white hover:bg-teal-500 disabled:opacity-50 transition cursor-pointer"
        >
          {loading ? "Creando cuenta..." : "Registrarme en el Club"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-400">
        ¿Ya eres socio?{" "}
        <Link href="/login" className="font-medium text-teal-400 underline">
          Inicia sesión aquí
        </Link>
      </p>
    </main>
  );
}