"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Menu, X, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { siteConfig } from "@/lib/config";

const navLinks = [
  { href: "#oblea", label: "Oblea GNC" },
  { href: "#prueba-hidraulica", label: "Prueba hidráulica" },
  { href: "#equipos-nuevos", label: "Equipos nuevos" },
  { href: "#electronica-valvulas", label: "Electrónica y válvulas" },
  { href: "#ubicacion", label: "Ubicación" },
  { href: "#consultar", label: "Consultá" },
];

export function Navbar({ onQuickConsult }: { onQuickConsult: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-brand-dark/95 backdrop-blur-md shadow-lg border-b border-white/10 py-2.5"
            : "bg-gradient-to-b from-brand-dark/80 to-transparent py-4"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <a
            href="#inicio"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red rounded-[6px]"
            aria-label={`${siteConfig.businessName} - Inicio`}
          >
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 overflow-hidden rounded-[6px] bg-brand-red shrink-0 border border-white/15">
              <Image
                src="/logo.png"
                alt={siteConfig.businessName}
                fill
                className="object-cover"
                sizes="44px"
                priority
              />
            </div>
            <div className="leading-none">
              <span className="font-display text-xl sm:text-2xl font-extrabold tracking-wide text-white uppercase block">
                {siteConfig.shortName}
              </span>
              <span className="font-subtitle text-[10px] tracking-[0.2em] text-white/75 uppercase block">
                Necochea
              </span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Navegación principal">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-white/85 hover:text-white transition-colors py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red rounded"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onQuickConsult}
              className="hidden sm:inline-flex items-center gap-2 bg-brand-red hover:bg-brand-red-hover text-white font-semibold text-sm px-4 py-2.5 min-h-[44px] rounded-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white group"
            >
              <span>Consultar</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[6px] bg-white/10 text-white hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
              aria-label="Abrir menú"
              aria-expanded={mobileOpen}
            >
              <Menu className="w-6 h-6" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-brand-dark text-white flex flex-col p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Menú móvil"
          >
            <div className="flex items-center justify-between pb-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 overflow-hidden rounded-[6px] bg-brand-red border border-white/15">
                  <Image src="/logo.png" alt={siteConfig.businessName} fill className="object-cover" sizes="40px" />
                </div>
                <span className="font-display text-2xl font-extrabold uppercase tracking-wide">
                  {siteConfig.shortName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-11 h-11 inline-flex items-center justify-center rounded-[6px] bg-white/10 hover:bg-white/20"
                aria-label="Cerrar menú"
              >
                <X className="w-6 h-6" strokeWidth={1.8} />
              </button>
            </div>

            <nav className="flex flex-col gap-2 py-8 flex-1">
              {navLinks.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-2xl uppercase tracking-wide py-3 px-3 rounded-[6px] hover:bg-white/5 text-white/90 hover:text-white flex items-center justify-between min-h-[48px]"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-5 h-5 text-brand-red" strokeWidth={1.8} />
                </motion.a>
              ))}
            </nav>

            <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onQuickConsult();
                }}
                className="w-full min-h-[48px] bg-brand-red hover:bg-brand-red-hover text-white font-semibold rounded-[6px] flex items-center justify-center gap-2"
              >
                <span>Armar consulta</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-center text-xs text-white/60">
                {siteConfig.address} · {siteConfig.phoneDisplay}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
