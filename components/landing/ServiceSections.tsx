"use client";

import { ArrowRight, BadgeCheck, CheckCircle2, Cpu, Gauge, Settings2, ShieldCheck, Wrench } from "lucide-react";
import { siteConfig } from "@/lib/config";
import { RedLineReveal, RevealBlock } from "./MotionPrimitives";

interface ServiceSectionsProps {
  onSelectService: (serviceLabel: string) => void;
}

export function ServiceSections({ onSelectService }: ServiceSectionsProps) {
  return (
    <>
      {/* SECCIÓN 1: OBLEA DE GNC EN EL DÍA (Claro) */}
      <section id="oblea" className="py-10 sm:py-16 lg:py-20 bg-white text-brand-dark">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-center">
            <RevealBlock className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 bg-brand-green/10 text-brand-green font-subtitle text-[11px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-[6px] mb-2.5">
                <BadgeCheck className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Habilitación en el día</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-dark mb-2">
                Oblea de GNC en el día
              </h2>
              <RedLineReveal className="mb-3 sm:mb-5" />
              <p className="text-brand-text text-sm sm:text-lg leading-relaxed mb-4">
                Renová tu oblea de GNC sin vueltas ni esperas innecesarias. Revisamos tu equipo y gestionamos el trámite para que sigas circulando tranquilo.
              </p>

              {/* Requisitos con checks verdes en grilla horizontal de 2 columnas */}
              <div className="bg-brand-light rounded-[8px] p-3.5 sm:p-5 border border-black/5 mb-4">
                <h3 className="font-subtitle text-[11px] font-bold uppercase tracking-widest text-brand-dark mb-2">
                  Documentación requerida
                </h3>
                <ul className="grid grid-cols-2 gap-2 sm:gap-3">
                  {siteConfig.obleaRequirements.map((req) => (
                    <li key={req} className="flex items-start gap-1.5 sm:gap-2.5 text-xs sm:text-base text-brand-dark font-medium">
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-brand-green shrink-0 mt-0.5" strokeWidth={2} />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectService("Oblea de GNC")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-red hover:bg-brand-red-hover text-white font-semibold px-6 py-3.5 min-h-[46px] rounded-[6px] transition-colors group text-sm sm:text-base"
              >
                <span>Consultar por oblea</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
              </button>
            </RevealBlock>

            <RevealBlock delay={0.1} className="lg:col-span-5">
              <div className="relative rounded-[8px] bg-brand-dark text-white p-5 sm:p-8 overflow-hidden border border-black/10">
                <div className="h-1.5 bg-diagonal-red absolute top-0 left-0 right-0" aria-hidden="true" />
                <div className="flex items-center justify-between mb-3 pt-1">
                  <span className="font-subtitle text-[11px] uppercase tracking-[0.2em] text-white/70">
                    Noi GNC SRL
                  </span>
                  <ShieldCheck className="w-6 h-6 text-brand-green" strokeWidth={1.6} />
                </div>
                <p className="font-display text-xl sm:text-3xl font-extrabold uppercase leading-tight mb-3">
                  “{siteConfig.brandPhrases.obleaBanner}”
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/10 text-xs">
                  <div className="bg-white/5 rounded-[6px] p-2.5">
                    <span className="block text-white/60 mb-0.5">Modalidad</span>
                    <span className="font-semibold text-white">En el día</span>
                  </div>
                  <div className="bg-white/5 rounded-[6px] p-2.5">
                    <span className="block text-white/60 mb-0.5">Asesoramiento</span>
                    <span className="font-semibold text-white">Directo por WhatsApp</span>
                  </div>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* SECCIÓN 2: PRUEBA HIDRÁULICA (Oscuro) */}
      <section id="prueba-hidraulica" className="py-10 sm:py-16 lg:py-20 bg-brand-dark text-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-center">
            <RevealBlock className="lg:col-span-5 order-2 lg:order-1">
              <div className="rounded-[8px] bg-brand-graphite border border-white/10 p-4 sm:p-8">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[6px] bg-brand-red/20 text-brand-red flex items-center justify-center shrink-0">
                    <Gauge className="w-5 h-5" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wide">
                    Control integral del cilindro
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-brand-dark/70 rounded-[6px] p-2.5 border border-white/5">
                    <span className="text-white/60 block">Incluye</span>
                    <span className="font-semibold text-white">Desmontaje y control</span>
                  </div>
                  <div className="bg-brand-dark/70 rounded-[6px] p-2.5 border border-white/5">
                    <span className="text-white/60 block">Combinable</span>
                    <span className="font-semibold text-white">Con oblea y válvula</span>
                  </div>
                </div>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.1} className="lg:col-span-7 order-1 lg:order-2">
              <span className="font-subtitle text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-red block mb-2">
                Seguridad de cilindros
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mb-2">
                Prueba hidráulica
              </h2>
              <RedLineReveal className="mb-3 sm:mb-5" />
              <p className="text-white/80 text-sm sm:text-lg leading-relaxed mb-4">
                Realizamos la prueba hidráulica de tus cilindros de GNC con seguimiento técnico completo. Si necesitás renovar la oblea o cambiar la válvula al mismo tiempo, coordinamos todo para que resuelvas el trámite de una sola vez.
              </p>
              <button
                type="button"
                onClick={() => onSelectService("Prueba hidráulica")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-red hover:bg-brand-red-hover text-white font-semibold px-6 py-3.5 min-h-[46px] rounded-[6px] transition-colors group text-sm sm:text-base"
              >
                <span>Consultar por prueba hidráulica</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
              </button>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: INSTALACIÓN DE EQUIPOS NUEVOS (Claro alterno) */}
      <section id="equipos-nuevos" className="py-10 sm:py-16 lg:py-20 bg-brand-light text-brand-dark">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-center">
            <RevealBlock className="lg:col-span-7">
              <span className="font-subtitle text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-red block mb-2">
                Conversión a GNC
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-dark mb-2">
                Instalación de equipos nuevos
              </h2>
              <RedLineReveal className="mb-3 sm:mb-5" />
              <p className="text-brand-text text-sm sm:text-lg leading-relaxed mb-3">
                Instalamos equipos nuevos de GNC adaptados a las características de tu vehículo, cuidando cada detalle técnico y estético del montaje. {siteConfig.brandPhrases.carePhrase}.
              </p>
              <button
                type="button"
                onClick={() => onSelectService("Equipo nuevo")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-red hover:bg-brand-red-hover text-white font-semibold px-6 py-3.5 min-h-[46px] rounded-[6px] transition-colors group text-sm sm:text-base"
              >
                <span>Consultar por equipo nuevo</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
              </button>
            </RevealBlock>

            <RevealBlock delay={0.1} className="lg:col-span-5">
              <div className="rounded-[8px] bg-white p-4 sm:p-8 border border-black/8 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-[6px] bg-brand-green/10 text-brand-green flex items-center justify-center shrink-0">
                    <Wrench className="w-5 h-5" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wide text-brand-dark">
                    Asesoramiento según tu vehículo
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
                  <div className="bg-brand-light rounded-[6px] p-2.5 sm:p-3.5">
                    <span className="font-semibold text-brand-dark block mb-0.5">Montaje prolijo</span>
                    <span className="text-xs text-brand-text">Instalación y calibración</span>
                  </div>
                  <div className="bg-brand-light rounded-[6px] p-2.5 sm:p-3.5">
                    <span className="font-semibold text-brand-dark block mb-0.5">Listo para usar</span>
                    <span className="text-xs text-brand-text">Salís con tu oblea vigente</span>
                  </div>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* SECCIÓN 4: ELECTRÓNICA Y VÁLVULAS (Oscuro) */}
      <section id="electronica-valvulas" className="py-10 sm:py-16 lg:py-20 bg-brand-dark text-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-center">
            <RevealBlock className="lg:col-span-5 order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-[8px] bg-brand-graphite border border-white/10 p-4 sm:p-6">
                  <Cpu className="w-6 h-6 text-brand-red mb-2.5" strokeWidth={1.6} />
                  <h3 className="font-display text-lg sm:text-xl font-bold uppercase mb-1">Electrónica</h3>
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                    Cambio y puesta a punto de módulos electrónicos (ej. AEB).
                  </p>
                </div>
                <div className="rounded-[8px] bg-brand-graphite border border-white/10 p-4 sm:p-6">
                  <Settings2 className="w-6 h-6 text-brand-green mb-2.5" strokeWidth={1.6} />
                  <h3 className="font-display text-lg sm:text-xl font-bold uppercase mb-1">Válvulas</h3>
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                    Reemplazo de válvula de cilindro y control de estanqueidad.
                  </p>
                </div>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.1} className="lg:col-span-7 order-1 lg:order-2">
              <span className="font-subtitle text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-red block mb-2">
                Reparación y mantenimiento
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mb-2">
                Electrónica y válvulas
              </h2>
              <RedLineReveal className="mb-3 sm:mb-5" />
              <p className="text-white/80 text-sm sm:text-lg leading-relaxed mb-4">
                Realizamos cambio de electrónica y cambio de válvula de cilindro. Si necesitás combinarlo con tu prueba hidráulica y la renovación de oblea, lo resolvemos todo junto en el día.
              </p>
              <button
                type="button"
                onClick={() => onSelectService("Electrónica / válvula")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-red hover:bg-brand-red-hover text-white font-semibold px-6 py-3.5 min-h-[46px] rounded-[6px] transition-colors group text-sm sm:text-base"
              >
                <span>Consultar</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
              </button>
            </RevealBlock>
          </div>
        </div>
      </section>
    </>
  );
}
