"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Lock, Mail, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@noignc.com.ar");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);
    if (res?.error) {
      setError("Email o contraseña incorrectos.");
      return;
    }
    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-brand-light flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[8px] border border-black/10 shadow-sm overflow-hidden">
        <div className="bg-brand-dark text-white p-6 flex items-center gap-3 border-b-4 border-brand-red">
          <div className="relative w-11 h-11 rounded-[6px] overflow-hidden bg-brand-red border border-white/15 shrink-0">
            <Image src="/logo.png" alt="Noi GNC SRL" fill className="object-cover" sizes="44px" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide leading-none">
              Noi GNC · Gestión
            </h1>
            <p className="text-xs text-white/70 mt-1">Panel privado de administración</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-[6px] bg-brand-red/10 border border-brand-red/30 text-brand-red text-sm font-medium"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-brand-dark mb-1">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-brand-text absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] pl-10 pr-3 rounded-[6px] border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-brand-dark mb-1">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brand-text absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] pl-10 pr-3 rounded-[6px] border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] bg-brand-red hover:bg-brand-red-hover text-white font-semibold rounded-[6px] text-sm transition-colors disabled:opacity-60"
          >
            {loading ? "Ingresando..." : "Ingresar al panel"}
          </button>

          <div className="pt-2 border-t border-black/8 flex items-center justify-between text-xs text-brand-text">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-brand-dark">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver al sitio</span>
            </Link>
            <span>Cambiar clave inicial en Configuración</span>
          </div>
        </form>
      </div>
    </div>
  );
}
