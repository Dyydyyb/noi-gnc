"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, MessageCircle } from "lucide-react";
import { siteConfig, buildWhatsAppUrl } from "@/lib/config";

export function HeroSection() {
  const prefersReduced = useReducedMotion();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReduced ? 0 : 0.1,
        delayChildren: prefersReduced ? 0 : 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: prefersReduced ? 0 : 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  return (
    <section
      id="inicio"
      className="relative h-[100svh] min-h-[580px] max-h-[100svh] w-full overflow-hidden bg-brand-dark flex items-center justify-center"
    >
      {/* Video background with subtle slow zoom */}
      <motion.div
        initial={prefersReduced ? false : { scale: 1 }}
        animate={prefersReduced ? undefined : { scale: 1.06 }}
        transition={{ duration: 18, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
        className="absolute inset-0 w-full h-full"
      >
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="w-full h-full object-cover"
        >
          <source src="/images/hero.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* Dark matte overlay 60% */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-brand-dark/75 via-brand-dark/60 to-brand-dark/85"
        aria-hidden="true"
      />

      {/* Diagonal subtle red accent bar at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-diagonal-red" aria-hidden="true" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 text-center flex flex-col items-center justify-center pt-16 pb-10"
      >
        {/* Logo */}
        <motion.div
          variants={itemVariants}
          className="relative w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mb-3 sm:mb-4 rounded-[8px] overflow-hidden border-2 border-white/20 shadow-lg bg-brand-red"
        >
          <Image
            src="/logo.png"
            alt={siteConfig.businessName}
            fill
            priority
            className="object-cover"
            sizes="96px"
          />
        </motion.div>

        {/* Tagline */}
        <motion.p
          variants={itemVariants}
          className="font-subtitle text-xs sm:text-sm font-semibold tracking-[0.28em] text-white/90 uppercase mb-3 px-3 py-1 rounded-[6px] border border-white/20 bg-brand-dark/50"
        >
          {siteConfig.tagline}
        </motion.p>

        {/* Title */}
        <motion.h1
          variants={itemVariants}
          className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold uppercase tracking-tight text-white leading-[0.98] mb-4"
        >
          {siteConfig.brandPhrases.heroTitle}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={itemVariants}
          className="text-base sm:text-xl text-white/85 max-w-2xl mb-7 leading-relaxed"
        >
          {siteConfig.brandPhrases.heroSubtitle}
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto mb-7"
        >
          <a
            href={buildWhatsAppUrl(
              "Hola Noi GNC! Quiero consultar por servicios de GNC para mi vehículo."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 bg-brand-red hover:bg-brand-red-hover text-white font-semibold px-6 py-3.5 min-h-[48px] rounded-[6px] transition-colors group"
          >
            <MessageCircle className="w-5 h-5" strokeWidth={1.8} />
            <span>Consultar por WhatsApp</span>
            <ArrowRight
              className="w-4 h-4 transition-transform group-hover:translate-x-1"
              strokeWidth={1.8}
            />
          </a>

          <a
            href="#servicios-resumen"
            className="inline-flex items-center justify-center gap-2 border border-white/60 hover:border-white hover:bg-white/10 text-white font-semibold px-6 py-3.5 min-h-[48px] rounded-[6px] transition-colors"
          >
            <span>Ver servicios</span>
          </a>
        </motion.div>

        {/* 3-point single line */}
        <motion.p
          variants={itemVariants}
          className="text-xs sm:text-sm font-medium text-white/80 tracking-wide whitespace-nowrap overflow-x-auto max-w-full"
        >
          Oblea en el día <span className="text-brand-red mx-1.5">·</span> Prueba hidráulica{" "}
          <span className="text-brand-red mx-1.5">·</span> Equipos nuevos
        </motion.p>
      </motion.div>

      {/* Scroll indicator */}
      <a
        href="#oblea"
        aria-label="Desplazar hacia abajo"
        className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex-col items-center text-white/65 hover:text-white transition-colors"
      >
        <ChevronDown className="w-6 h-6 animate-bounce" strokeWidth={1.6} />
      </a>
    </section>
  );
}
