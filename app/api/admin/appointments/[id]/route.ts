import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addMonths } from "date-fns";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();

  if (body.convertToJob) {
    const appt = await prisma.appointment.findUnique({
      where: { id: params.id },
      include: {
        vehicle: true,
        services: { include: { service: true } },
      },
    });
    if (!appt) return NextResponse.json({ error: "Turno no encontrado" }, { status: 404 });
    if (!appt.vehicleId) {
      return NextResponse.json(
        { error: "El turno necesita un vehículo asignado para convertirse en trabajo" },
        { status: 400 }
      );
    }

    const existingJob = await prisma.job.findUnique({ where: { appointmentId: appt.id } });
    if (existingJob) {
      return NextResponse.json({ error: "Este turno ya fue convertido en trabajo" }, { status: 400 });
    }

    const totalPrice = appt.services.reduce((s, item) => s + (item.service.basePrice ?? 0), 0);
    const materialCost = appt.services.reduce((s, item) => s + (item.service.estimatedCost ?? 0), 0);
    const jobDate = new Date();
    const jobStatus = body.cobrado ? "COBRADO" : "FINALIZADO";
    const paymentMethod = body.paymentMethod || "EFECTIVO";

    const job = await prisma.job.create({
      data: {
        clientId: appt.clientId,
        vehicleId: appt.vehicleId,
        appointmentId: appt.id,
        date: jobDate,
        totalPrice,
        materialCost,
        paymentMethod,
        status: jobStatus,
        notes: appt.notes || "Generado desde turno",
        items: {
          create: appt.services.map((s) => ({
            serviceId: s.serviceId,
            price: s.service.basePrice ?? 0,
            expiresAt: s.service.validityMonths
              ? addMonths(jobDate, s.service.validityMonths)
              : null,
          })),
        },
      },
    });

    await prisma.appointment.update({
      where: { id: appt.id },
      data: { status: "REALIZADO" },
    });

    if (jobStatus === "COBRADO" && totalPrice > 0) {
      await prisma.transaction.create({
        data: {
          type: "INGRESO",
          category: appt.services[0]?.service.name || "Servicio GNC",
          amount: totalPrice,
          date: jobDate,
          paymentMethod,
          description: `Trabajo desde turno - ${appt.vehicle?.plate || ""}`,
          jobId: job.id,
        },
      });
    }

    return NextResponse.json({ ok: true, job });
  }

  const updateData: Record<string, unknown> = {};
  if (body.date) updateData.date = new Date(body.date);
  if (body.durationMin !== undefined) updateData.durationMin = Number(body.durationMin);
  if (body.status) updateData.status = body.status;
  if (body.notes !== undefined) updateData.notes = body.notes;
  if (body.vehicleId !== undefined) updateData.vehicleId = body.vehicleId || null;

  if (Array.isArray(body.serviceIds)) {
    await prisma.appointmentService.deleteMany({ where: { appointmentId: params.id } });
    updateData.services = {
      create: (body.serviceIds as string[]).map((sid) => ({ serviceId: sid })),
    };
  }

  const updated = await prisma.appointment.update({
    where: { id: params.id },
    data: updateData,
    include: {
      client: true,
      vehicle: true,
      services: { include: { service: true } },
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  await prisma.appointment.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
