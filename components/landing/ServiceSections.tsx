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
      <section id="oblea" className="py-16 sm:py-24 bg-white text-brand-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <RevealBlock className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 bg-brand-green/10 text-brand-green font-subtitle text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-[6px] mb-4">
                <BadgeCheck className="w-4 h-4" strokeWidth={1.8} />
                <span>Habilitación en el día</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-dark mb-3">
                Oblea de GNC en el día
              </h2>
              <RedLineReveal className="mb-5" />
              <p className="text-brand-text text-base sm:text-lg leading-relaxed mb-6">
                Renová tu oblea de GNC sin vueltas ni esperas innecesarias. Revisamos tu equipo y gestionamos el trámite para que sigas circulando tranquilo.
              </p>

              {/* Requisitos con checks verdes */}
              <div className="bg-brand-light rounded-[8px] p-5 sm:p-6 border border-black/5 mb-6">
                <h3 className="font-subtitle text-xs font-bold uppercase tracking-widest text-brand-dark mb-3">
                  Documentación requerida
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {siteConfig.obleaRequirements.map((req) => (
                    <li key={req} className="flex items-start gap-2.5 text-sm sm:text-base text-brand-dark font-medium">
                      <CheckCircle2 className="w-5 h-5 text-brand-green shrink-0 mt-0.5" strokeWidth={2} />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectService("Oblea de GNC")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-red hover:bg-brand-red-hover text-white font-semibold px-7 py-4 min-h-[48px] rounded-[6px] transition-colors group"
              >
                <span>Consultar por oblea</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
              </button>
            </RevealBlock>

            <RevealBlock delay={0.1} className="lg:col-span-5">
              <div className="relative rounded-[8px] bg-brand-dark text-white p-7 sm:p-9 overflow-hidden border border-black/10">
                <div className="h-2 bg-diagonal-red absolute top-0 left-0 right-0" aria-hidden="true" />
                <div className="flex items-center justify-between mb-6 pt-2">
                  <span className="font-subtitle text-xs uppercase tracking-[0.2em] text-white/70">
                    Noi GNC SRL
                  </span>
                  <ShieldCheck className="w-8 h-8 text-brand-green" strokeWidth={1.6} />
                </div>
                <p className="font-display text-2xl sm:text-3xl font-extrabold uppercase leading-tight mb-4">
                  “{siteConfig.brandPhrases.obleaBanner}”
                </p>
                <p className="text-sm text-white/75 leading-relaxed mb-6">
                  Atención ágil en Necochea. Consultanos disponibilidad antes de acercarte con tu vehículo.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10 text-xs">
                  <div className="bg-white/5 rounded-[6px] p-3">
                    <span className="block text-white/60 mb-0.5">Modalidad</span>
                    <span className="font-semibold text-white">En el día</span>
                  </div>
                  <div className="bg-white/5 rounded-[6px] p-3">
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
      <section id="prueba-hidraulica" className="py-16 sm:py-24 bg-brand-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <RevealBlock className="lg:col-span-5 order-2 lg:order-1">
              <div className="rounded-[8px] bg-brand-graphite border border-white/10 p-7 sm:p-9">
                <div className="w-12 h-12 rounded-[6px] bg-brand-red/20 text-brand-red flex items-center justify-center mb-5">
                  <Gauge className="w-6 h-6" strokeWidth={1.6} />
                </div>
                <h3 className="font-display text-2xl font-bold uppercase tracking-wide mb-3">
                  Control integral del cilindro
                </h3>
                <p className="text-sm text-white/75 leading-relaxed mb-5">
                  La prueba hidráulica verifica el estado y la resistencia del cilindro de GNC mediante inspección y ensayo controlado, garantizando un funcionamiento seguro.
                </p>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-brand-dark/70 rounded-[6px] p-3 border border-white/5">
                    <span className="text-white/60 block">Incluye</span>
                    <span className="font-semibold text-white">Desmontaje y control</span>
                  </div>
                  <div className="bg-brand-dark/70 rounded-[6px] p-3 border border-white/5">
                    <span className="text-white/60 block">Combinable</span>
                    <span className="font-semibold text-white">Con oblea y válvula</span>
                  </div>
                </div>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.1} className="lg:col-span-7 order-1 lg:order-2">
              <span className="font-subtitle text-xs font-semibold uppercase tracking-[0.2em] text-brand-red block mb-3">
                Seguridad de cilindros
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mb-3">
                Prueba hidráulica
              </h2>
              <RedLineReveal className="mb-5" />
              <p className="text-white/80 text-base sm:text-lg leading-relaxed mb-6">
                Realizamos la prueba hidráulica de tus cilindros de GNC con equipamiento y seguimiento técnico completo. Si necesitás renovar la oblea o cambiar la válvula al mismo tiempo, coordinamos todo para que resuelvas el trámite de una sola vez.
              </p>
              <button
                type="button"
                onClick={() => onSelectService("Prueba hidráulica")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-red hover:bg-brand-red-hover text-white font-semibold px-7 py-4 min-h-[48px] rounded-[6px] transition-colors group"
              >
                <span>Consultar por prueba hidráulica</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
              </button>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: INSTALACIÓN DE EQUIPOS NUEVOS (Claro alterno) */}
      <section id="equipos-nuevos" className="py-16 sm:py-24 bg-brand-light text-brand-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <RevealBlock className="lg:col-span-7">
              <span className="font-subtitle text-xs font-semibold uppercase tracking-[0.2em] text-brand-red block mb-3">
                Conversión a GNC
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-dark mb-3">
                Instalación de equipos nuevos
              </h2>
              <RedLineReveal className="mb-5" />
              <p className="text-brand-text text-base sm:text-lg leading-relaxed mb-4">
                Instalamos equipos nuevos de GNC adaptados a las características de tu vehículo, cuidando cada detalle técnico y estético del montaje.
              </p>
              <p className="font-medium text-brand-dark text-sm sm:text-base mb-6">
                {siteConfig.brandPhrases.carePhrase}. {siteConfig.brandPhrases.noDoubtCta}.
              </p>
              <button
                type="button"
                onClick={() => onSelectService("Equipo nuevo")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-red hover:bg-brand-red-hover text-white font-semibold px-7 py-4 min-h-[48px] rounded-[6px] transition-colors group"
              >
                <span>Consultar por equipo nuevo</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
              </button>
            </RevealBlock>

            <RevealBlock delay={0.1} className="lg:col-span-5">
              <div className="rounded-[8px] bg-white p-7 sm:p-9 border border-black/8 shadow-sm">
                <div className="w-12 h-12 rounded-[6px] bg-brand-green/10 text-brand-green flex items-center justify-center mb-5">
                  <Wrench className="w-6 h-6" strokeWidth={1.6} />
                </div>
                <h3 className="font-display text-2xl font-bold uppercase tracking-wide mb-4 text-brand-dark">
                  Asesoramiento según tu vehículo
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-brand-light rounded-[6px] p-3.5">
                    <span className="font-semibold text-brand-dark block mb-1">Montaje prolijo</span>
                    <span className="text-xs text-brand-text">Instalación cuidada y calibración</span>
                  </div>
                  <div className="bg-brand-light rounded-[6px] p-3.5">
                    <span className="font-semibold text-brand-dark block mb-1">Listo para usar</span>
                    <span className="text-xs text-brand-text">Salís con tu oblea vigente</span>
                  </div>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* SECCIÓN 4: ELECTRÓNICA Y VÁLVULAS (Oscuro) */}
      <section id="electronica-valvulas" className="py-16 sm:py-24 bg-brand-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <RevealBlock className="lg:col-span-5 order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-[8px] bg-brand-graphite border border-white/10 p-5 sm:p-6">
                  <Cpu className="w-7 h-7 text-brand-red mb-4" strokeWidth={1.6} />
                  <h3 className="font-display text-xl font-bold uppercase mb-2">Electrónica</h3>
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                    Cambio y puesta a punto de módulos electrónicos (por ejemplo AEB).
                  </p>
                </div>
                <div className="rounded-[8px] bg-brand-graphite border border-white/10 p-5 sm:p-6">
                  <Settings2 className="w-7 h-7 text-brand-green mb-4" strokeWidth={1.6} />
                  <h3 className="font-display text-xl font-bold uppercase mb-2">Válvulas</h3>
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                    Reemplazo de válvula de cilindro y verificación de estanqueidad.
                  </p>
                </div>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.1} className="lg:col-span-7 order-1 lg:order-2">
              <span className="font-subtitle text-xs font-semibold uppercase tracking-[0.2em] text-brand-red block mb-3">
                Reparación y mantenimiento
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mb-3">
                Electrónica y válvulas
              </h2>
              <RedLineReveal className="mb-5" />
              <p className="text-white/80 text-base sm:text-lg leading-relaxed mb-6">
                Realizamos cambio de electrónica y cambio de válvula de cilindro. Si necesitás combinarlo con tu prueba hidráulica y la renovación de oblea, lo resolvemos todo junto en el día para que no pierdas tiempo.
              </p>
              <button
                type="button"
                onClick={() => onSelectService("Electrónica / válvula")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-red hover:bg-brand-red-hover text-white font-semibold px-7 py-4 min-h-[48px] rounded-[6px] transition-colors group"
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
