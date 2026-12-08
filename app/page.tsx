import { siteConfig } from "@/lib/config";
import { LandingClient } from "@/components/landing/LandingClient";
import type { PublicServiceItem } from "@/components/landing/ServicesCarousel";

export const dynamic = "force-dynamic";

const FALLBACK_SERVICES: PublicServiceItem[] = [
  {
    id: "fallback-oblea",
    name: "Oblea de GNC",
    slug: "oblea-gnc",
    description:
      "Renovación de oblea de GNC en el día. Verificación completa del equipo y documentación.",
    category: "Habilitación",
    color: "#B91C26",
    icon: "BadgeCheck",
  },
  {
    id: "fallback-ph",
    name: "Prueba hidráulica",
    slug: "prueba-hidraulica",
    description:
      "Prueba hidráulica de cilindros de GNC con desmontaje, inspección y certificación.",
    category: "Cilindros",
    color: "#141414",
    icon: "Gauge",
  },
  {
    id: "fallback-inst",
    name: "Instalación de equipo nuevo",
    slug: "instalacion-equipo-nuevo",
    description:
      "Instalación completa de equipos nuevos de GNC adaptados a tu vehículo.",
    category: "Instalación",
    color: "#1F7A3E",
    icon: "Wrench",
  },
  {
    id: "fallback-elec",
    name: "Cambio de electrónica",
    slug: "cambio-electronica",
    description:
      "Reemplazo y calibración de electrónica de GNC (ej. AEB). Puede combinarse con oblea en el día.",
    category: "Reparación",
    color: "#2A2A2A",
    icon: "Cpu",
  },
  {
    id: "fallback-valv",
    name: "Cambio de válvula",
    slug: "cambio-valvula",
    description:
      "Cambio de válvula de cilindro y control de estanqueidad junto con tu trámite.",
    category: "Reparación",
    color: "#4A4A4A",
    icon: "Settings2",
  },
];

export default async function HomePage() {
  let services: PublicServiceItem[] = FALLBACK_SERVICES;

  if (process.env.DATABASE_URL) {
    try {
      const { prisma } = await import("@/lib/prisma");
      const dbServices = await prisma.service.findMany({
        where: { isActive: true, isPublic: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          category: true,
          color: true,
          icon: true,
        },
      });
      if (dbServices.length > 0) {
        services = dbServices;
      }
    } catch (error) {
      console.warn("DB unavailable on HomePage, using fallback services:", error);
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutomotiveBusiness",
    name: siteConfig.businessName,
    description: siteConfig.description,
    telephone: `+54 9 ${siteConfig.phoneDisplay}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Calle 59 Nº 981",
      addressLocality: "Necochea",
      addressRegion: "Buenos Aires",
      postalCode: siteConfig.postalCode,
      addressCountry: "AR",
    },
    sameAs: [siteConfig.instagramUrl],
    areaServed: "Necochea, Buenos Aires, Argentina",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingClient services={services} />
    </>
  );
}
