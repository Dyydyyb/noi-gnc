import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { demoAppointments } from "@/lib/demo-store";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const fallback = {
    appointments: demoAppointments,
    template:
      "Hola {{nombre}}! Confirmamos tu turno en Noi GNC para el {{fecha}} a las {{hora}} ({{servicio}} - {{vehiculo}}). Te esperamos en Calle 59 Nº 981, Necochea.",
  };
  if (!process.env.DATABASE_URL) return NextResponse.json(fallback);

  try {
    const [appointments, template] = await Promise.all([
      prisma.appointment.findMany({
        include: {
          client: true,
          vehicle: true,
          services: { include: { service: true } },
        },
        orderBy: { date: "asc" },
      }),
      prisma.messageTemplate.findUnique({ where: { key: "confirmacion_turno" } }),
    ]);

    return NextResponse.json({ appointments, template: template?.content || "" });
  } catch {
    return NextResponse.json(fallback);
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const start = new Date(body.date);
  const durationMin = Number(body.durationMin || 60);
  const end = new Date(start.getTime() + durationMin * 60000);

  // Detección de superposición (aviso, no bloqueo)
  const dayStart = new Date(start);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(start);
  dayEnd.setHours(23, 59, 59, 999);

  const sameDay = await prisma.appointment.findMany({
    where: {
      date: { gte: dayStart, lte: dayEnd },
      status: { notIn: ["CANCELADO", "AUSENTE"] },
    },
  });

  const hasOverlap = sameDay.some((a) => {
    const aStart = a.date.getTime();
    const aEnd = aStart + a.durationMin * 60000;
    return start.getTime() < aEnd && end.getTime() > aStart;
  });

  const serviceIds: string[] = Array.isArray(body.serviceIds) ? body.serviceIds : [];

  const created = await prisma.appointment.create({
    data: {
      clientId: body.clientId,
      vehicleId: body.vehicleId || null,
      date: start,
      durationMin,
      status: body.status || "PENDIENTE",
      notes: body.notes || null,
      services: {
        create: serviceIds.map((sid) => ({ serviceId: sid })),
      },
    },
    include: {
      client: true,
      vehicle: true,
      services: { include: { service: true } },
    },
  });

  return NextResponse.json({ appointment: created, overlapWarning: hasOverlap }, { status: 201 });
}
