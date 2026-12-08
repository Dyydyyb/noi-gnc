"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ServiceIcon } from "./ServiceIcon";
import { RedLineReveal, RevealBlock } from "./MotionPrimitives";

export interface PublicServiceItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  color: string;
  icon: string;
}

export function ServicesCarousel({
  services,
  onSelectService,
}: {
  services: PublicServiceItem[];
  onSelectService: (serviceName: string) => void;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    dragFree: false,
    containScroll: "trimSnaps",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", () => {
      setScrollSnaps(emblaApi.scrollSnapList());
      onSelect();
    });
  }, [emblaApi, onSelect]);

  return (
    <section id="servicios-resumen" className="py-10 sm:py-16 lg:py-20 bg-white text-brand-dark">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="font-subtitle text-xs font-semibold uppercase tracking-[0.2em] text-brand-red block mb-2">
              Catálogo de taller
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
              Servicios en un vistazo
            </h2>
            <RedLineReveal className="mt-3" />
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              className="w-11 h-11 rounded-[6px] border border-black/15 hover:border-brand-dark flex items-center justify-center transition-colors"
              aria-label="Servicio anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              className="w-11 h-11 rounded-[6px] border border-black/15 hover:border-brand-dark flex items-center justify-center transition-colors"
              aria-label="Siguiente servicio"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </RevealBlock>

        <div className="overflow-hidden" ref={emblaRef} role="region" aria-label="Carrusel de servicios">
          <div className="flex gap-4 sm:gap-6">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex-[0_0_82%] sm:flex-[0_0_46%] lg:flex-[0_0_31%] min-w-0"
              >
                <article className="group h-full bg-brand-light rounded-[8px] p-6 border border-black/8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-md relative overflow-hidden">
                  {/* Red line that draws on hover */}
                  <span
                    className="absolute top-0 left-0 h-[3px] w-0 group-hover:w-full bg-brand-red transition-all duration-300"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-[6px] bg-white border border-black/8 flex items-center justify-center text-brand-red">
                        <ServiceIcon name={service.icon} className="w-5 h-5" />
                      </div>
                      <span className="font-subtitle text-[11px] font-semibold uppercase tracking-widest text-brand-text">
                        {service.category}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-brand-dark mb-2">
                      {service.name}
                    </h3>
                    <p className="text-sm text-brand-text leading-relaxed mb-6">
                      {service.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectService(service.name)}
                    className="w-full min-h-[44px] inline-flex items-center justify-between px-4 py-2.5 rounded-[6px] bg-brand-dark hover:bg-brand-red text-white text-sm font-semibold transition-colors"
                  >
                    <span>Consultar</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </article>
              </div>
            ))}
          </div>
        </div>

        {/* Animated pagination dots */}
        {scrollSnaps.length > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            {scrollSnaps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => emblaApi?.scrollTo(idx)}
                aria-label={`Ir a grupo ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === selectedIndex ? "w-7 bg-brand-red" : "w-2 bg-black/20 hover:bg-black/40"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
