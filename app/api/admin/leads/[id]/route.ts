import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();

  if (body.convertToClientAndAppt) {
    const lead = await prisma.lead.findUnique({ where: { id: params.id } });
    if (!lead) return NextResponse.json({ error: "Consulta no encontrada" }, { status: 404 });

    const client = await prisma.client.create({
      data: {
        name: lead.name,
        phone: lead.phone || "Sin teléfono",
        notes: `Convertido desde consulta web (${lead.serviceInterest}). ${lead.comments || ""}`,
      },
    });

    let vehicleId: string | null = null;
    if (lead.vehicleBrand || lead.vehicleModel || lead.vehiclePlate) {
      const vehicle = await prisma.vehicle.create({
        data: {
          clientId: client.id,
          plate: (lead.vehiclePlate || "A CONFIRMAR").toUpperCase(),
          brand: lead.vehicleBrand || "A confirmar",
          model: lead.vehicleModel || "A confirmar",
          year: lead.vehicleYear ? Number(lead.vehicleYear) || null : null,
        },
      });
      vehicleId = vehicle.id;
    }

    const apptDate = body.appointmentDate
      ? new Date(body.appointmentDate)
      : new Date(Date.now() + 24 * 60 * 60 * 1000);
    apptDate.setHours(10, 0, 0, 0);

    const matchedService = await prisma.service.findFirst({
      where: { name: { contains: lead.serviceInterest.split(" ")[0] } },
    });

    const appointment = await prisma.appointment.create({
      data: {
        clientId: client.id,
        vehicleId,
        date: apptDate,
        durationMin: matchedService?.durationMin || 60,
        status: "PENDIENTE",
        notes: lead.comments || `Consulta web: ${lead.serviceInterest}`,
        services: matchedService ? { create: [{ serviceId: matchedService.id }] } : undefined,
      },
    });

    const updatedLead = await prisma.lead.update({
      where: { id: lead.id },
      data: { status: "TURNO_ASIGNADO", clientId: client.id },
    });

    return NextResponse.json({ ok: true, client, appointment, lead: updatedLead });
  }

  const updated = await prisma.lead.update({
    where: { id: params.id },
    data: { status: body.status },
  });
  return NextResponse.json(updated);
}
