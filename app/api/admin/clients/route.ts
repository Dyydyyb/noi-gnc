import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { demoClients } from "@/lib/demo-store";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(100, Math.max(1, Number(sp.get("limit") || 20)));

  if (!process.env.DATABASE_URL) {
    const filtered = q
      ? demoClients.filter(
          (c) =>
            c.name.toLowerCase().includes(q.toLowerCase()) ||
            c.phone.includes(q) ||
            c.vehicles.some((v) => v.plate.toLowerCase().includes(q.toLowerCase()))
        )
      : demoClients;
    return NextResponse.json({ total: filtered.length, page: 1, limit, clients: filtered });
  }

  try {

  const where = q
    ? {
        OR: [
          { name: { contains: q } },
          { phone: { contains: q } },
          { vehicles: { some: { plate: { contains: q.toUpperCase() } } } },
        ],
      }
    : {};

  const [total, clients] = await Promise.all([
    prisma.client.count({ where }),
    prisma.client.findMany({
      where,
      include: {
        vehicles: true,
        jobs: {
          orderBy: { date: "desc" },
          include: { items: { include: { service: true } } },
        },
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return NextResponse.json({ total, page, limit, clients });
  } catch (err) {
    console.warn("Clients DB fallback:", err);
    return NextResponse.json({ total: demoClients.length, page: 1, limit, clients: demoClients });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  if (!body.name || !body.phone) {
    return NextResponse.json({ error: "Nombre y teléfono son obligatorios" }, { status: 400 });
  }

  const client = await prisma.client.create({
    data: {
      name: body.name,
      dni: body.dni || null,
      phone: body.phone,
      email: body.email || null,
      notes: body.notes || null,
      tags: body.tags || "",
      vehicles: body.vehicle?.plate
        ? {
            create: {
              plate: String(body.vehicle.plate).toUpperCase(),
              brand: body.vehicle.brand || "",
              model: body.vehicle.model || "",
              year: body.vehicle.year ? Number(body.vehicle.year) : null,
            },
          }
        : undefined,
    },
    include: { vehicles: true },
  });

  return NextResponse.json(client, { status: 201 });
}
