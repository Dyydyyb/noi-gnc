import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addDays, addMonths, subDays, subMonths } from "date-fns";

const prisma = new PrismaClient();

// Seed determinístico con datos ficticios claramente de ejemplo para demostración.
function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seededRandom(20261208);
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

const firstNames = [
  "Martín", "Lucas", "Federico", "Santiago", "Nicolás", "Juan", "Matías", "Diego",
  "Carlos", "Gustavo", "Pablo", "Alejandro", "Sebastián", "Mariano", "Fernando",
  "Laura", "Carolina", "Valeria", "Lucía", "María", "Sofía", "Camila", "Andrea",
  "Florencia", "Romina", "Marcela", "Julieta", "Agustín", "Tomás", "Ezequiel",
];
const lastNames = [
  "González", "Rodríguez", "Gómez", "Fernández", "López", "Díaz", "Martínez",
  "Pérez", "García", "Sánchez", "Romero", "Sosa", "Torres", "Álvarez", "Ruiz",
  "Ramírez", "Flores", "Acosta", "Benítez", "Medina", "Suárez", "Herrera",
  "Aguirre", "Pereyra", "Giménez", "Molina", "Castro", "Ortiz", "Silva", "Rojas",
];

const carModels = [
  { brand: "Volkswagen", model: "Gol Trend" },
  { brand: "Renault", model: "Kangoo" },
  { brand: "Fiat", model: "Cronos" },
  { brand: "Chevrolet", model: "Corsa" },
  { brand: "Peugeot", model: "208" },
  { brand: "Toyota", model: "Etios" },
  { brand: "Ford", model: "Ecosport" },
  { brand: "Fiat", model: "Siena" },
  { brand: "Renault", model: "Sandero" },
  { brand: "Volkswagen", model: "Voyage" },
  { brand: "Chevrolet", model: "Prisma" },
  { brand: "Ford", model: "Fiesta" },
  { brand: "Peugeot", model: "Partner" },
  { brand: "Fiat", model: "Fiorino" },
];

const regulators = [
  { brand: "Tomasetto Achille", model: "AT09" },
  { brand: "AEB", model: "MP48" },
  { brand: "Oyrsa", model: "G3" },
  { brand: "Landi Renzo", model: "LI02" },
  { brand: "Salustri", model: "S200" },
];

const electronics = ["AEB MP48", "AEB 2001N", "Tomasetto 4ta Gen", "Oyrsa OBD", "5ta Generación AEB"];
const valves = ["Válvula eléctrica estándar", "Válvula con exceso de flujo", "Electroválvula AEB"];
const technicians = ["Marcos (Ejemplo)", "Leandro (Ejemplo)", "Cristian (Ejemplo)"];
const paymentMethods = ["EFECTIVO", "TRANSFERENCIA", "TARJETA", "MERCADOPAGO"];

function generatePlate(idx: number): string {
  const letters = "ABCDEFGHJKLMNPRSTUVWXYZ";
  if (idx % 3 === 0) {
    const l1 = letters[idx % letters.length];
    const l2 = letters[(idx * 3) % letters.length];
    const l3 = letters[(idx * 7) % letters.length];
    const num = String(100 + ((idx * 37) % 899));
    return `${l1}${l2}${l3} ${num}`;
  }
  const l1 = letters[idx % letters.length];
  const l2 = letters[(idx * 5) % letters.length];
  const num = String(100 + ((idx * 53) % 899));
  const l3 = letters[(idx * 2) % letters.length];
  const l4 = letters[(idx * 9) % letters.length];
  return `${l1}${l2} ${num} ${l3}${l4}`;
}

async function main() {
  console.log("Iniciando seed de Noi GNC SRL...");

  // 1. Usuarios iniciales
  const adminHash = await bcrypt.hash("NoiGnc2026!", 10);
  const opHash = await bcrypt.hash("NoiTaller2026!", 10);

  await prisma.user.upsert({
    where: { email: "admin@noignc.com.ar" },
    update: {},
    create: {
      name: "Administrador Noi GNC",
      email: "admin@noignc.com.ar",
      passwordHash: adminHash,
      role: "ADMIN",
      chartPrefs: JSON.stringify({}),
    },
  });

  await prisma.user.upsert({
    where: { email: "taller@noignc.com.ar" },
    update: {},
    create: {
      name: "Operador Taller",
      email: "taller@noignc.com.ar",
      passwordHash: opHash,
      role: "OPERADOR",
      chartPrefs: JSON.stringify({}),
    },
  });

  // 2. Categorías de egresos
  const expenseCategories = [
    { name: "Insumos y repuestos", color: "#B91C26" },
    { name: "Válvulas y electrónica", color: "#141414" },
    { name: "Herramientas y equipos", color: "#2A2A2A" },
    { name: "Alquiler", color: "#4A4A4A" },
    { name: "Servicios", color: "#6B7280" },
    { name: "Sueldos", color: "#1F7A3E" },
    { name: "Impuestos", color: "#98141C" },
    { name: "Combustible", color: "#B45309" },
    { name: "Publicidad", color: "#374151" },
    { name: "Otros", color: "#9CA3AF" },
  ];

  for (const cat of expenseCategories) {
    await prisma.expenseCategory.upsert({
      where: { name: cat.name },
      update: { color: cat.color },
      create: cat,
    });
  }

  // 3. Plantillas de WhatsApp
  const templates = [
    {
      key: "recordatorio_vencimiento",
      name: "Recordatorio de vencimiento",
      content:
        "Hola {{nombre}}! Te escribimos de Noi GNC. Tu {{servicio}} del {{vehiculo}} ({{dominio}}) vence el {{fecha}}. ¿Querés que te reservemos un turno?",
    },
    {
      key: "confirmacion_turno",
      name: "Confirmación de turno",
      content:
        "Hola {{nombre}}! Confirmamos tu turno en Noi GNC para el {{fecha}} a las {{hora}} ({{servicio}} - {{vehiculo}}). Te esperamos en Calle 59 Nº 981, Necochea.",
    },
    {
      key: "respuesta_consulta",
      name: "Respuesta a consulta web",
      content:
        "Hola {{nombre}}! Gracias por comunicarte con Noi GNC. Recibimos tu consulta por {{servicio}} para tu {{vehiculo}}. ¿En qué momento te queda cómodo pasar?",
    },
  ];

  for (const tpl of templates) {
    await prisma.messageTemplate.upsert({
      where: { key: tpl.key },
      update: {},
      create: tpl,
    });
  }

  // 4. Configuración inicial
  await prisma.setting.upsert({
    where: { key: "businessHours" },
    update: {},
    create: {
      key: "businessHours",
      value: JSON.stringify({
        enabled: false,
        note: "TODO: Confirmar horarios reales de atención con Noi GNC SRL",
        days: [
          { day: "Lunes a Viernes", open: "", close: "" },
          { day: "Sábados", open: "", close: "" },
        ],
      }),
    },
  });

  await prisma.setting.upsert({
    where: { key: "businessInfo" },
    update: {},
    create: {
      key: "businessInfo",
      value: JSON.stringify({
        name: "Noi GNC SRL",
        address: "Calle 59 Nº 981, Necochea",
        phone: "2262-661966",
        whatsapp: "5492262661966",
        instagram: "@noigncsrl",
      }),
    },
  });

  // 5. Catálogo de servicios
  // TODO: Confirmar vigencias (validityMonths) según normativa vigente con el cliente
  const servicesData = [
    {
      name: "Oblea de GNC",
      slug: "oblea-gnc",
      description:
        "Renovación de oblea de GNC en el día. Verificación completa del equipo y documentación.",
      category: "Habilitación",
      basePrice: 35000, // Ejemplo ficticio
      estimatedCost: 12000,
      durationMin: 45,
      color: "#B91C26",
      icon: "BadgeCheck",
      validityMonths: 12, // TODO: Confirmar vigencia de ejemplo
      isPublic: true,
      generatesReminder: true,
      isActive: true,
      sortOrder: 1,
    },
    {
      name: "Prueba hidráulica",
      slug: "prueba-hidraulica",
      description:
        "Prueba hidráulica de cilindros de GNC con desmontaje, inspección y certificación.",
      category: "Cilindros",
      basePrice: 95000, // Ejemplo ficticio
      estimatedCost: 38000,
      durationMin: 180,
      color: "#141414",
      icon: "Gauge",
      validityMonths: 60, // TODO: Confirmar vigencia de ejemplo
      isPublic: true,
      generatesReminder: true,
      isActive: true,
      sortOrder: 2,
    },
    {
      name: "Instalación de equipo nuevo",
      slug: "instalacion-equipo-nuevo",
      description:
        "Instalación completa de equipos nuevos de GNC adaptados a tu vehículo.",
      category: "Instalación",
      basePrice: 980000, // Ejemplo ficticio
      estimatedCost: 620000,
      durationMin: 480,
      color: "#1F7A3E",
      icon: "Wrench",
      validityMonths: 12, // TODO: Primera oblea al instalar
      isPublic: true,
      generatesReminder: true,
      isActive: true,
      sortOrder: 3,
    },
    {
      name: "Cambio de electrónica",
      slug: "cambio-electronica",
      description:
        "Reemplazo y calibración de electrónica de GNC (ej. AEB). Puede combinarse con oblea en el día.",
      category: "Reparación",
      basePrice: 145000, // Ejemplo ficticio
      estimatedCost: 85000,
      durationMin: 120,
      color: "#2A2A2A",
      icon: "Cpu",
      validityMonths: null,
      isPublic: true,
      generatesReminder: false,
      isActive: true,
      sortOrder: 4,
    },
    {
      name: "Cambio de válvula",
      slug: "cambio-valvula",
      description:
        "Cambio de válvula de cilindro y control de estanqueidad junto con tu trámite.",
      category: "Reparación",
      basePrice: 68000, // Ejemplo ficticio
      estimatedCost: 34000,
      durationMin: 90,
      color: "#4A4A4A",
      icon: "Settings2",
      validityMonths: null,
      isPublic: true,
      generatesReminder: false,
      isActive: true,
      sortOrder: 5,
    },
  ];

  const services = [];
  for (const s of servicesData) {
    const created = await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: s,
    });
    services.push(created);
  }

  const existingClients = await prisma.client.count();
  if (existingClients > 0) {
    console.log("Base de datos ya poblada. Saltando seed masivo.");
    return;
  }

  // 6. ~50 Clientes + ~70 Vehículos
  const clients: { id: string; name: string; phone: string }[] = [];
  const vehicles: { id: string; clientId: string; plate: string; brand: string; model: string }[] = [];

  for (let i = 0; i < 50; i++) {
    const name = `${pick(firstNames)} ${pick(lastNames)} (Ej.)`;
    const phone = `2262-${String(400000 + i * 137).slice(0, 6)}`;
    const client = await prisma.client.create({
      data: {
        name,
        dni: i % 3 === 0 ? String(28000000 + i * 145231) : null,
        phone,
        email: i % 4 === 0 ? `cliente${i + 1}@ejemplo.com` : null,
        notes: i % 5 === 0 ? "Cliente habitual de Necochea (dato de ejemplo)." : null,
        tags: i % 4 === 0 ? "Frecuente" : i % 7 === 0 ? "Flota / Remís" : "",
      },
    });
    clients.push(client);

    const numVehicles = i < 20 ? 2 : 1; // 20*2 + 30*1 = 70 vehículos
    for (let v = 0; v < numVehicles; v++) {
      const car = pick(carModels);
      const reg = pick(regulators);
      const cylCount = rand() > 0.75 ? 2 : 1;
      const vehicle = await prisma.vehicle.create({
        data: {
          clientId: client.id,
          plate: generatePlate(i * 3 + v),
          brand: car.brand,
          model: car.model,
          year: 2010 + Math.floor(rand() * 15),
          regulatorBrand: reg.brand,
          regulatorModel: reg.model,
          cylinderCount: cylCount,
          cylinderCapacity: cylCount === 2 ? "2 x 30L" : pick(["40L", "50L", "60L"]),
          cylinderSerials: `CIL-${1000 + i * 10 + v}`,
          valveType: pick(valves),
          electronicsType: pick(electronics),
        },
      });
      vehicles.push(vehicle);
    }
  }

  const now = new Date();

  // 7. ~150 Trabajos distribuidos en los últimos 14 meses (incluyendo hoy y esta semana)
  // Algunos con vencimientos pasados, próximos 30 días y vigentes
  const obleaSvc = services.find((s) => s.slug === "oblea-gnc")!;
  const phSvc = services.find((s) => s.slug === "prueba-hidraulica")!;
  const instSvc = services.find((s) => s.slug === "instalacion-equipo-nuevo")!;
  const elecSvc = services.find((s) => s.slug === "cambio-electronica")!;
  const valvSvc = services.find((s) => s.slug === "cambio-valvula")!;

  for (let j = 0; j < 150; j++) {
    const vehicle = vehicles[j % vehicles.length];
    // Distribuir fechas: últimos 390 días + algunos hoy/esta semana
    let jobDate: Date;
    if (j < 6) {
      jobDate = subDays(now, j % 3); // Muy recientes
    } else if (j < 35) {
      // Trabajos de hace ~11 a 13 meses para generar vencimientos próximos y vencidos de oblea!
      jobDate = subDays(now, 335 + Math.floor(rand() * 60));
    } else {
      jobDate = subDays(now, Math.floor(rand() * 180));
    }

    const r = rand();
    let chosenServices = [obleaSvc];
    if (r < 0.48) {
      chosenServices = [obleaSvc];
    } else if (r < 0.7) {
      chosenServices = [phSvc, obleaSvc];
    } else if (r < 0.82) {
      chosenServices = [elecSvc, valvSvc];
    } else if (r < 0.92) {
      chosenServices = [phSvc, valvSvc, obleaSvc];
    } else {
      chosenServices = [instSvc];
    }

    const totalPrice = chosenServices.reduce((acc, s) => acc + (s.basePrice ?? 35000), 0);
    const materialCost = chosenServices.reduce((acc, s) => acc + (s.estimatedCost ?? 12000), 0);
    const status = j < 3 ? "EN_PROCESO" : j === 4 ? "FINALIZADO" : "COBRADO";
    const paymentMethod = pick(paymentMethods);

    const job = await prisma.job.create({
      data: {
        clientId: vehicle.clientId,
        vehicleId: vehicle.id,
        date: jobDate,
        totalPrice,
        materialCost,
        paymentMethod,
        status,
        technician: pick(technicians),
        notes: "Trabajo de ejemplo generado por seed.",
        items: {
          create: chosenServices.map((s) => ({
            serviceId: s.id,
            price: s.basePrice ?? 35000,
            expiresAt: s.validityMonths ? addMonths(jobDate, s.validityMonths) : null,
          })),
        },
      },
    });

    if (status === "COBRADO") {
      await prisma.transaction.create({
        data: {
          type: "INGRESO",
          category: chosenServices[0].name,
          amount: totalPrice,
          date: jobDate,
          paymentMethod,
          description: `Trabajo ${chosenServices.map((s) => s.name).join(" + ")} - ${vehicle.plate}`,
          jobId: job.id,
        },
      });
    }
  }

  // 8. Egresos de ejemplo de los últimos 6 meses
  for (let m = 0; m < 6; m++) {
    const monthBase = subMonths(now, m);
    const monthlyExpenses = [
      { category: "Alquiler", amount: 420000, provider: "Inmobiliaria Ejemplo", desc: "Alquiler taller" },
      { category: "Sueldos", amount: 950000, provider: "Personal", desc: "Sueldos del mes" },
      { category: "Insumos y repuestos", amount: 185000 + m * 12000, provider: "Distribuidora GNC", desc: "Obleas, caños y selladores" },
      { category: "Válvulas y electrónica", amount: 240000 + (m % 2) * 55000, provider: "AEB / Repuestos", desc: "Stock válvulas y módulos" },
      { category: "Servicios", amount: 95000, provider: "Usina / Gas / Internet", desc: "Servicios del taller" },
      { category: "Impuestos", amount: 160000, provider: "ARCA / ARBA", desc: "Cargas e impuestos" },
    ];
    for (const exp of monthlyExpenses) {
      await prisma.transaction.create({
        data: {
          type: "EGRESO",
          category: exp.category,
          amount: exp.amount,
          date: subDays(monthBase, Math.floor(rand() * 15) + 1),
          paymentMethod: pick(["TRANSFERENCIA", "EFECTIVO"]),
          provider: exp.provider,
          description: exp.desc,
        },
      });
    }
  }

  // 9. Turnos pasados y futuros (para que el calendario se vea completo en Día, Semana, Mes y Año)
  const apptOffsets = [-7, -5, -2, -1, 0, 0, 0, 1, 1, 2, 3, 5, 8, 12, 16, 22, 30, 45];
  const hours = [9, 10, 11, 14, 15, 16, 17];
  for (let a = 0; a < apptOffsets.length; a++) {
    const offset = apptOffsets[a];
    const vehicle = vehicles[(a * 3) % vehicles.length];
    const apptDate = addDays(now, offset);
    apptDate.setHours(hours[a % hours.length], 0, 0, 0);

    const status =
      offset < 0
        ? a % 4 === 0
          ? "AUSENTE"
          : "REALIZADO"
        : offset === 0
        ? a % 2 === 0
          ? "CONFIRMADO"
          : "PENDIENTE"
        : a % 2 === 0
        ? "CONFIRMADO"
        : "PENDIENTE";

    const svc = a % 3 === 0 ? phSvc : a % 4 === 0 ? elecSvc : obleaSvc;
    await prisma.appointment.create({
      data: {
        clientId: vehicle.clientId,
        vehicleId: vehicle.id,
        date: apptDate,
        durationMin: svc.durationMin,
        status,
        notes: "Turno de ejemplo",
        services: {
          create: [{ serviceId: svc.id }],
        },
      },
    });
  }

  // 10. Consultas / Leads Web de ejemplo
  const leadsSample = [
    {
      name: "Hernán Vázquez (Ej.)",
      phone: "2262-512345",
      vehicleBrand: "Volkswagen",
      vehicleModel: "Gol Trend",
      vehicleYear: "2018",
      vehiclePlate: "AC 412 KL",
      obleaStatus: "Vence este mes",
      docsStatus: "Sí",
      preferredWhen: "Esta semana",
      serviceInterest: "Oblea de GNC",
      status: "NUEVO",
    },
    {
      name: "Lorena Méndez (Ej.)",
      phone: "2262-589012",
      vehicleBrand: "Renault",
      vehicleModel: "Kangoo",
      vehicleYear: "2019",
      vehiclePlate: "AD 890 MN",
      obleaStatus: "Ya venció",
      docsStatus: "No sé qué llevar",
      preferredWhen: "Hoy",
      serviceInterest: "Prueba hidráulica",
      status: "NUEVO",
    },
    {
      name: "Matías Duarte (Ej.)",
      phone: "2262-445566",
      vehicleBrand: "Fiat",
      vehicleModel: "Cronos",
      vehicleYear: "2022",
      vehiclePlate: "AF 112 PQ",
      obleaStatus: "Es la primera vez",
      docsStatus: "Sí",
      preferredWhen: "Estoy averiguando",
      serviceInterest: "Instalación de equipo nuevo",
      status: "CONTACTADO",
    },
    {
      name: "Gustavo Pereyra (Ej.)",
      phone: "2262-601122",
      vehicleBrand: "Chevrolet",
      vehicleModel: "Corsa",
      vehicleYear: "2014",
      vehiclePlate: "NQR 345",
      obleaStatus: "En 1 a 3 meses",
      docsStatus: "Sí",
      preferredWhen: "Esta semana",
      serviceInterest: "Electrónica / válvula",
      status: "TURNO_ASIGNADO",
    },
    {
      name: "Carolina Suárez (Ej.)",
      phone: "2262-633445",
      vehicleBrand: "Toyota",
      vehicleModel: "Etios",
      vehicleYear: "2020",
      vehiclePlate: "AE 774 RS",
      obleaStatus: "Vence este mes",
      docsStatus: "Sí",
      preferredWhen: "Esta semana",
      serviceInterest: "Oblea de GNC",
      status: "CERRADO",
    },
  ];

  for (const l of leadsSample) {
    await prisma.lead.create({
      data: {
        ...l,
        source: "Web",
        generatedMessage: `Hola Noi GNC! Soy ${l.name}. Quiero consultar por ${l.serviceInterest} para mi ${l.vehicleBrand} ${l.vehicleModel} ${l.vehicleYear}. Mi oblea: ${l.obleaStatus}. Documentación: ${l.docsStatus}. Me gustaría ir ${l.preferredWhen}. ¿Me pasan disponibilidad y qué tengo que llevar? Gracias!`,
      },
    });
  }

  console.log("Seed completado con éxito.");
}

main()
  .catch((e) => {
    console.error("Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
