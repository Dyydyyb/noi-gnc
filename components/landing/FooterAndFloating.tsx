"use client";

import Image from "next/image";
import Link from "next/link";
import { MessageCircle, ArrowUpRight } from "lucide-react";
import { siteConfig, buildWhatsAppUrl } from "@/lib/config";

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function FooterAndFloating({ onQuickConsult }: { onQuickConsult: () => void }) {
  return (
    <>
      <footer className="bg-brand-dark text-white border-t border-white/10 pt-8 pb-20 lg:pb-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="relative h-10 w-10 rounded-[6px] overflow-hidden bg-brand-red border border-white/15">
                  <Image src="/logo.png" alt={siteConfig.businessName} fill className="object-cover" sizes="40px" />
                </div>
                <div>
                  <span className="font-display text-xl font-extrabold uppercase tracking-wide block">
                    {siteConfig.businessName}
                  </span>
                  <span className="text-xs text-white/60">{siteConfig.city}</span>
                </div>
              </div>
              <p className="text-sm text-white/70 max-w-sm leading-relaxed">
                {siteConfig.description}
              </p>
            </div>

            <div className="md:col-span-4">
              <h3 className="font-subtitle text-xs font-semibold uppercase tracking-widest text-white/60 mb-3">
                Secciones
              </h3>
              <ul className="grid grid-cols-2 gap-2 text-sm">
                <li>
                  <a href="#oblea" className="text-white/80 hover:text-white">Oblea GNC</a>
                </li>
                <li>
                  <a href="#prueba-hidraulica" className="text-white/80 hover:text-white">Prueba hidráulica</a>
                </li>
                <li>
                  <a href="#equipos-nuevos" className="text-white/80 hover:text-white">Equipos nuevos</a>
                </li>
                <li>
                  <a href="#electronica-valvulas" className="text-white/80 hover:text-white">Electrónica y válvulas</a>
                </li>
                <li>
                  <a href="#ubicacion" className="text-white/80 hover:text-white">Ubicación</a>
                </li>
                <li>
                  <a href="#consultar" className="text-white/80 hover:text-white">Armá tu consulta</a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 flex flex-col gap-3">
              <h3 className="font-subtitle text-xs font-semibold uppercase tracking-widest text-white/60">
                Contacto
              </h3>
              <a
                href={buildWhatsAppUrl("Hola Noi GNC! Quiero hacer una consulta.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white/85 hover:text-white"
              >
                <MessageCircle className="w-4 h-4 text-brand-whatsapp" />
                <span>{siteConfig.phoneDisplay}</span>
              </a>
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white/85 hover:text-white"
              >
                <InstagramIcon className="w-4 h-4 text-brand-red" />
                <span>{siteConfig.instagramHandle}</span>
              </a>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-xs text-white/45 hover:text-white/80 mt-2"
              >
                <span>Acceso gestión</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
            <p>© {new Date().getFullYear()} {siteConfig.businessName}. Necochea, Buenos Aires.</p>
            <p>{siteConfig.address}</p>
          </div>
        </div>
      </footer>

      {/* Desktop floating WhatsApp button (matte, subtle pulse, zero neon) */}
      <a
        href={buildWhatsAppUrl("Hola Noi GNC! Quiero hacer una consulta.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp a Noi GNC"
        className="hidden lg:flex fixed bottom-6 right-6 z-40 items-center gap-2.5 bg-brand-whatsapp hover:brightness-95 text-brand-dark font-bold px-4 py-3 rounded-full shadow-lg transition-transform hover:scale-105"
      >
        <MessageCircle className="w-5 h-5" strokeWidth={2} />
        <span className="text-sm">WhatsApp</span>
      </a>

      {/* Mobile fixed bottom bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-brand-dark/95 backdrop-blur-md border-t border-white/15 px-3 py-2.5 flex items-center gap-2.5">
        <a
          href={buildWhatsAppUrl("Hola Noi GNC! Quiero hacer una consulta.")}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-h-[46px] bg-brand-whatsapp text-brand-dark font-bold text-sm rounded-[6px] inline-flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" strokeWidth={2} />
          <span>WhatsApp</span>
        </a>
        <button
          type="button"
          onClick={onQuickConsult}
          className="flex-1 min-h-[46px] bg-brand-red hover:bg-brand-red-hover text-white font-semibold text-sm rounded-[6px] inline-flex items-center justify-center"
        >
          Consultar
        </button>
      </div>
    </>
  );
}
