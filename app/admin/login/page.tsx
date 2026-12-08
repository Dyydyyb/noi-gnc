"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEnter = async () => {
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email: "admin@noignc.com.ar",
      password: "NoiGnc2026!",
      redirect: false,
    });

    setLoading(false);
    if (res?.error) {
      setError("No se pudo iniciar sesión. Verificá que la base de datos esté inicializada.");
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
            <p className="text-xs text-white/70 mt-1">Panel privado CRM + ERP</p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-[6px] bg-brand-red/10 border border-brand-red/30 text-brand-red text-sm font-medium"
            >
              {error}
            </div>
          )}

          <div className="bg-brand-light rounded-[6px] p-4 border border-black/5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-brand-green shrink-0 mt-0.5" />
            <p className="text-xs text-brand-text leading-relaxed">
              Acceso directo habilitado temporalmente. Hacé clic en{" "}
              <strong className="text-brand-dark">Ingresar</strong> para entrar al panel de administración.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleEnter}
            className="w-full min-h-[48px] bg-brand-red hover:bg-brand-red-hover text-white font-semibold rounded-[6px] text-sm transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            <span>{loading ? "Ingresando..." : "Ingresar al panel"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-2 border-t border-black/8 flex items-center justify-between text-xs text-brand-text">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-brand-dark">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver al sitio</span>
            </Link>
            <span>Noi GNC SRL · Necochea</span>
          </div>
        </div>
      </div>
    </div>
  );
}
