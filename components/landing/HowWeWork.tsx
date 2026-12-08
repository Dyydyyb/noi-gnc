"use client";

import { motion } from "framer-motion";
import { MessageSquare, FileCheck2, Wrench, BadgeCheck } from "lucide-react";
import { RevealBlock, RedLineReveal } from "./MotionPrimitives";

const steps = [
  {
    num: "01",
    title: "Consultá",
    desc: "Escribinos por WhatsApp o armá tu consulta acá abajo en menos de un minuto.",
    Icon: MessageSquare,
  },
  {
    num: "02",
    title: "Traé tu vehículo y documentación",
    desc: "Acercate a Calle 59 Nº 981, Necochea, con DNI y cédula del vehículo o título.",
    Icon: FileCheck2,
  },
  {
    num: "03",
    title: "Hacemos el trabajo",
    desc: "Revisamos tu equipo, realizamos la prueba, instalación o reparación necesaria.",
    Icon: Wrench,
  },
  {
    num: "04",
    title: "Retirás con tu oblea",
    desc: "Salís con tu vehículo listo y la oblea vigente en el día.",
    Icon: BadgeCheck,
  },
];

export function HowWeWork() {
  return (
    <section className="py-10 sm:py-16 lg:py-20 bg-brand-light text-brand-dark">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <RevealBlock className="mb-6 sm:mb-10">
          <span className="font-subtitle text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-red block mb-1.5">
            Simple y sin vueltas
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
            Cómo trabajamos
          </h2>
          <RedLineReveal className="mt-2.5" />
        </RevealBlock>

        <div className="relative">
          {/* Connecting red line that draws on viewport enter (desktop) */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block absolute top-8 left-8 right-8 h-[2px] bg-brand-red origin-left z-0"
            aria-hidden="true"
          />

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5 sm:overflow-visible relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.Icon;
              return (
                <RevealBlock
                  key={step.num}
                  delay={idx * 0.08}
                  className="min-w-[76%] snap-start sm:min-w-0 bg-white rounded-[8px] p-4 sm:p-6 border border-black/8 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-[6px] bg-brand-dark text-white flex items-center justify-center">
                      <Icon className="w-5 h-5" strokeWidth={1.7} />
                    </div>
                    <span className="font-display text-2xl sm:text-3xl font-extrabold text-brand-red/25">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold uppercase tracking-tight mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-text leading-relaxed">{step.desc}</p>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
