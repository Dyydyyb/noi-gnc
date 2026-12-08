import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { demoExpirations } from "@/lib/demo-store";
import { addDays } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const fallback = {
    items: demoExpirations,
    template:
      "Hola {{nombre}}! Te escribimos de Noi GNC. Tu {{servicio}} del {{vehiculo}} ({{dominio}}) vence el {{fecha}}. ¿Querés que te reservemos un turno?",
  };
  if (!process.env.DATABASE_URL) return NextResponse.json(fallback);

  try {

  const filter = req.nextUrl.searchParams.get("filter") || "todos";
  const serviceId = req.nextUrl.searchParams.get("serviceId") || "";
  const now = new Date();

  let dateWhere: Record<string, Date> = { not: undefined as unknown as Date };
  if (filter === "vencidos") {
    dateWhere = { lt: now };
  } else if (filter === "30d") {
    dateWhere = { gte: now, lte: addDays(now, 30) };
  } else if (filter === "60d") {
    dateWhere = { gte: now, lte: addDays(now, 60) };
  } else if (filter === "90d") {
    dateWhere = { gte: now, lte: addDays(now, 90) };
  }

  const items = await prisma.jobItem.findMany({
    where: {
      expiresAt: filter === "todos" ? { not: null } : dateWhere,
      ...(serviceId ? { serviceId } : {}),
    },
    include: {
      service: true,
      job: {
        include: {
          client: {
            include: {
              reminders: { orderBy: { sentAt: "desc" }, take: 5 },
            },
          },
          vehicle: true,
        },
      },
    },
    orderBy: { expiresAt: "asc" },
    take: 200,
  });

  const template = await prisma.messageTemplate.findUnique({
    where: { key: "recordatorio_vencimiento" },
  });

  return NextResponse.json({ items, template: template?.content || "" });
  } catch {
    return NextResponse.json(fallback);
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const reminder = await prisma.reminder.create({
    data: {
      clientId: body.clientId,
      vehicleId: body.vehicleId,
      serviceId: body.serviceId,
      dueDate: new Date(body.dueDate),
      sentAt: new Date(),
      channel: "WHATSAPP",
      notes: body.notes || "Recordatorio enviado por WhatsApp",
    },
  });

  return NextResponse.json(reminder, { status: 201 });
}
