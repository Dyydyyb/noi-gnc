import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/config";
import { LandingClient } from "@/components/landing/LandingClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const services = await prisma.service.findMany({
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
