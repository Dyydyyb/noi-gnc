import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  if (!body.clientId || !body.plate || !body.brand || !body.model) {
    return NextResponse.json({ error: "Datos de vehículo incompletos" }, { status: 400 });
  }

  const vehicle = await prisma.vehicle.create({
    data: {
      clientId: body.clientId,
      plate: String(body.plate).toUpperCase(),
      brand: body.brand,
      model: body.model,
      year: body.year ? Number(body.year) : null,
      regulatorBrand: body.regulatorBrand || null,
      regulatorModel: body.regulatorModel || null,
      cylinderCount: body.cylinderCount ? Number(body.cylinderCount) : null,
      cylinderCapacity: body.cylinderCapacity || null,
      cylinderSerials: body.cylinderSerials || null,
      valveType: body.valveType || null,
      electronicsType: body.electronicsType || null,
      notes: body.notes || null,
    },
  });
  return NextResponse.json(vehicle, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "ID requerido" }, { status: 400 });

  const vehicle = await prisma.vehicle.update({
    where: { id: body.id },
    data: {
      plate: body.plate ? String(body.plate).toUpperCase() : undefined,
      brand: body.brand,
      model: body.model,
      year: body.year ? Number(body.year) : null,
      regulatorBrand: body.regulatorBrand || null,
      regulatorModel: body.regulatorModel || null,
      cylinderCount: body.cylinderCount ? Number(body.cylinderCount) : null,
      cylinderCapacity: body.cylinderCapacity || null,
      cylinderSerials: body.cylinderSerials || null,
      valveType: body.valveType || null,
      electronicsType: body.electronicsType || null,
      notes: body.notes || null,
    },
  });
  return NextResponse.json(vehicle);
}
