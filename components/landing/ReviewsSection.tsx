"use client";

import useEmblaCarousel from "embla-carousel-react";
import { Star } from "lucide-react";
import { reviews } from "@/lib/reviews";
import { RedLineReveal, RevealBlock } from "./MotionPrimitives";

export function ReviewsSection() {
  const [emblaRef] = useEmblaCarousel({ align: "start" });

  // Si no hay reseñas reales cargadas en /lib/reviews.ts, ocultar la sección por completo.
  if (!reviews || reviews.length === 0) {
    return null;
  }

  return (
    <section id="opiniones" className="py-16 sm:py-24 bg-white text-brand-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <RevealBlock className="mb-10">
          <span className="font-subtitle text-xs font-semibold uppercase tracking-[0.2em] text-brand-red block mb-2">
            Clientes en Necochea
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
            Opiniones reales
          </h2>
          <RedLineReveal className="mt-3" />
        </RevealBlock>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-4 sm:gap-6">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="flex-[0_0_85%] sm:flex-[0_0_46%] lg:flex-[0_0_32%] bg-brand-light rounded-[8px] p-6 border border-black/8"
              >
                <div className="flex items-center gap-1 mb-3 text-brand-red">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-brand-red" />
                  ))}
                </div>
                <p className="text-sm text-brand-dark leading-relaxed mb-4">“{rev.comment}”</p>
                <div className="text-xs text-brand-text font-medium">
                  {rev.author}
                  {rev.vehicle ? ` · ${rev.vehicle}` : ""}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
