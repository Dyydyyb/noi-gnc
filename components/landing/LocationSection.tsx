"use client";

import { MapPin, Phone, Clock, ExternalLink } from "lucide-react";
import { siteConfig, buildWhatsAppUrl } from "@/lib/config";
import { RedLineReveal, RevealBlock } from "./MotionPrimitives";

function InstagramIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function LocationSection() {
  return (
    <section id="ubicacion" className="py-10 sm:py-16 lg:py-20 bg-brand-dark text-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          <RevealBlock className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="font-subtitle text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-red block mb-1.5">
                Dónde estamos
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight mb-2">
                Ubicación en Necochea
              </h2>
              <RedLineReveal className="mb-4 sm:mb-6" />

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-3.5">
                <div className="col-span-2 lg:col-span-1 flex items-start gap-3 bg-brand-graphite rounded-[8px] p-3.5 sm:p-4 border border-white/10">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-brand-red shrink-0 mt-0.5" strokeWidth={1.8} />
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-white/60 block">
                      Dirección
                    </span>
                    <p className="font-semibold text-sm sm:text-base text-white">{siteConfig.address}</p>
                    <p className="text-xs text-white/70">
                      {siteConfig.city} (CP {siteConfig.postalCode})
                    </p>
                  </div>
                </div>

                <a
                  href={buildWhatsAppUrl("Hola Noi GNC! Quisiera hacer una consulta.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 bg-brand-graphite hover:bg-white/10 rounded-[8px] p-3 sm:p-4 border border-white/10 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-brand-whatsapp shrink-0" strokeWidth={1.8} />
                    <div className="min-w-0">
                      <span className="text-[10px] sm:text-xs uppercase tracking-wider text-white/60 block">
                        WhatsApp
                      </span>
                      <p className="font-semibold text-xs sm:text-base text-white truncate">{siteConfig.phoneDisplay}</p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-white/50 shrink-0 hidden sm:block" />
                </a>

                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 bg-brand-graphite hover:bg-white/10 rounded-[8px] p-3 sm:p-4 border border-white/10 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <InstagramIcon className="w-4 h-4 sm:w-5 sm:h-5 text-brand-red shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] sm:text-xs uppercase tracking-wider text-white/60 block">
                        Instagram
                      </span>
                      <p className="font-semibold text-xs sm:text-base text-white truncate">{siteConfig.instagramHandle}</p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-white/50 shrink-0 hidden sm:block" />
                </a>

                {siteConfig.showHours && siteConfig.hours.length > 0 && (
                  <div className="col-span-2 lg:col-span-1 flex items-start gap-3.5 bg-brand-graphite rounded-[8px] p-4 border border-white/10">
                    <Clock className="w-5 h-5 text-white/70 shrink-0 mt-0.5" strokeWidth={1.8} />
                    <div className="w-full">
                      <span className="text-xs uppercase tracking-wider text-white/60 block mb-1.5">
                        Horarios de atención
                      </span>
                      <ul className="space-y-1 text-sm">
                        {siteConfig.hours.map((h) => (
                          <li key={h.day} className="flex justify-between gap-2">
                            <span className="text-white/80">{h.day}</span>
                            <span className="font-medium text-white">{h.time}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <p className="text-xs text-white/55 mt-4 italic hidden sm:block">
              “{siteConfig.brandPhrases.thanksPhrase}”
            </p>
          </RevealBlock>

          <RevealBlock delay={0.1} className="lg:col-span-7">
            <div className="w-full h-[210px] sm:h-[360px] lg:h-full lg:min-h-[360px] rounded-[8px] overflow-hidden border border-white/15 bg-brand-graphite">
              <iframe
                title="Mapa de Noi GNC SRL en Necochea"
                src={siteConfig.googleMapsEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
