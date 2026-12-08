import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const client = await prisma.client.findUnique({
    where: { id: params.id },
    include: {
      vehicles: {
        include: {
          jobs: {
            orderBy: { date: "desc" },
            include: { items: { include: { service: true } } },
          },
        },
      },
      jobs: {
        orderBy: { date: "desc" },
        include: { vehicle: true, items: { include: { service: true } } },
      },
      appointments: {
        orderBy: { date: "desc" },
        include: { vehicle: true, services: { include: { service: true } } },
      },
      reminders: {
        orderBy: { createdAt: "desc" },
        include: { service: true, vehicle: true },
      },
    },
  });

  if (!client) return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
  return NextResponse.json(client);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const updated = await prisma.client.update({
    where: { id: params.id },
    data: {
      name: body.name,
      dni: body.dni ?? null,
      phone: body.phone,
      email: body.email ?? null,
      notes: body.notes ?? null,
      tags: body.tags ?? "",
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  await prisma.client.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
