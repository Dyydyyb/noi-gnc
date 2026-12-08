import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addMonths } from "date-fns";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const existing = await prisma.job.findUnique({
    where: { id: params.id },
    include: { vehicle: true, items: { include: { service: true } }, transactions: true },
  });
  if (!existing) return NextResponse.json({ error: "Trabajo no encontrado" }, { status: 404 });

  const nextStatus = body.status ?? existing.status;
  const nextTotal = body.totalPrice !== undefined ? Number(body.totalPrice) : existing.totalPrice;
  const nextMethod = body.paymentMethod ?? existing.paymentMethod;

  const updated = await prisma.job.update({
    where: { id: params.id },
    data: {
      status: nextStatus,
      totalPrice: nextTotal,
      materialCost: body.materialCost !== undefined ? Number(body.materialCost) : existing.materialCost,
      paymentMethod: nextMethod,
      technician: body.technician !== undefined ? body.technician : existing.technician,
      notes: body.notes !== undefined ? body.notes : existing.notes,
    },
    include: { client: true, vehicle: true, items: { include: { service: true } } },
  });

  // Recalcular vencimientos si pasa a FINALIZADO o COBRADO
  if (nextStatus === "FINALIZADO" || nextStatus === "COBRADO") {
    for (const item of existing.items) {
      if (item.service.validityMonths && !item.expiresAt) {
        await prisma.jobItem.update({
          where: { id: item.id },
          data: { expiresAt: addMonths(existing.date, item.service.validityMonths) },
        });
      }
    }
  }

  // Generar ingreso automático en finanzas al marcar como COBRADO (si no existe aún)
  if (nextStatus === "COBRADO" && existing.transactions.length === 0 && nextTotal > 0) {
    await prisma.transaction.create({
      data: {
        type: "INGRESO",
        category: existing.items[0]?.service.name || "Trabajo GNC",
        amount: nextTotal,
        date: new Date(),
        paymentMethod: nextMethod,
        description: `Trabajo ${existing.items.map((i) => i.service.name).join(" + ")} - ${existing.vehicle.plate}`,
        jobId: existing.id,
      },
    });
  }

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  await prisma.job.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
