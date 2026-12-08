export const siteConfig = {
  businessName: "Noi GNC SRL",
  shortName: "NOI GNC",
  tagline: "NECOCHEA · GNC",
  description:
    "Somos una empresa dedicada a oblea de GNC en el día, prueba hidráulica e instalación de equipos nuevos.",
  city: "Necochea, Buenos Aires, Argentina",
  postalCode: "7630",
  // TODO: Confirmar con el cliente si la altura exacta se muestra como "Calle 59 Nº 981" o "59-981"
  address: "Calle 59 Nº 981, Necochea",
  phoneDisplay: "2262-661966",
  whatsappNumber: "5492262661966",
  whatsappUrl: "https://wa.me/5492262661966",
  instagramHandle: "@noigncsrl",
  instagramUrl: "https://www.instagram.com/noigncsrl/",
  googleMapsQuery: "Noi GNC Necochea",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=Noi%20GNC%20Necochea&t=&z=15&ie=UTF8&iwloc=&output=embed",

  // Frases reales de marca
  brandPhrases: {
    heroTitle: "Tu oblea de GNC, en el día",
    heroSubtitle:
      "Oblea, prueba hidráulica e instalación de equipos nuevos. Consultanos.",
    obleaBanner: "Recordá renovar tu oblea, nosotros la tenemos en el día",
    carePhrase: "Tu auto merece el mejor cuidado",
    consultCta: "Consultanos",
    noDoubtCta: "No dudes en consultar",
    thanksPhrase: "Gracias a todos los clientes que nos siguen eligiendo",
  },

  // TODO: Completar la lista completa de requisitos según la gráfica original del cliente
  obleaRequirements: [
    "DNI del titular o autorizado",
    "Cédula del vehículo o título",
    // TODO: Agregar requisitos adicionales confirmados por Noi GNC SRL
  ],

  // TODO: Confirmar horarios reales de atención con el cliente.
  // Mientras `showHours` sea false, el bloque permanece oculto en la landing pública.
  showHours: false,
  hours: [
    // Ejemplo editable para cuando el cliente los confirme:
    // { day: "Lunes a Viernes", time: "08:30 a 12:30 / 15:00 a 19:00" },
    // { day: "Sábados", time: "09:00 a 13:00" },
  ] as { day: string; time: string }[],
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
