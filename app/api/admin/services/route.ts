import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { demoServices } from "@/lib/demo-store";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  if (!process.env.DATABASE_URL) return NextResponse.json(demoServices);
  try {
    const services = await prisma.service.findMany({ orderBy: { sortOrder: "asc" } });
    return NextResponse.json(services);
  } catch {
    return NextResponse.json(demoServices);
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  if (!body.name || !body.description) {
    return NextResponse.json({ error: "Nombre y descripción obligatorios" }, { status: 400 });
  }

  const slugBase = String(body.name)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const count = await prisma.service.count();
  const created = await prisma.service.create({
    data: {
      name: body.name,
      slug: `${slugBase}-${Date.now().toString().slice(-4)}`,
      description: body.description,
      category: body.category || "Taller",
      basePrice: body.basePrice ? Number(body.basePrice) : null,
      estimatedCost: body.estimatedCost ? Number(body.estimatedCost) : null,
      durationMin: Number(body.durationMin || 60),
      color: body.color || "#B91C26",
      icon: body.icon || "Wrench",
      validityMonths: body.validityMonths ? Number(body.validityMonths) : null,
      isPublic: body.isPublic !== undefined ? Boolean(body.isPublic) : true,
      generatesReminder: body.generatesReminder !== undefined ? Boolean(body.generatesReminder) : true,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : count + 1,
    },
  });

  return NextResponse.json(created, { status: 201 });
}
