import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const updated = await prisma.service.update({
    where: { id: params.id },
    data: {
      name: body.name,
      description: body.description,
      category: body.category,
      basePrice: body.basePrice !== undefined ? (body.basePrice ? Number(body.basePrice) : null) : undefined,
      estimatedCost:
        body.estimatedCost !== undefined ? (body.estimatedCost ? Number(body.estimatedCost) : null) : undefined,
      durationMin: body.durationMin !== undefined ? Number(body.durationMin) : undefined,
      color: body.color,
      icon: body.icon,
      validityMonths:
        body.validityMonths !== undefined
          ? body.validityMonths
            ? Number(body.validityMonths)
            : null
          : undefined,
      isPublic: body.isPublic,
      generatesReminder: body.generatesReminder,
      isActive: body.isActive,
      sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  await prisma.service.update({
    where: { id: params.id },
    data: { isActive: false, isPublic: false },
  });
  return NextResponse.json({ ok: true });
}
