import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createLeadSchema = z.object({
  name: z.string().min(2, "Ingresá tu nombre"),
  phone: z.string().optional().nullable(),
  vehicleBrand: z.string().optional().nullable(),
  vehicleModel: z.string().optional().nullable(),
  vehicleYear: z.string().optional().nullable(),
  vehiclePlate: z.string().optional().nullable(),
  obleaStatus: z.string().optional().nullable(),
  docsStatus: z.string().optional().nullable(),
  preferredWhen: z.string().optional().nullable(),
  serviceInterest: z.string().min(1, "Seleccioná un servicio"),
  comments: z.string().optional().nullable(),
  generatedMessage: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.create({
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone ?? null,
        vehicleBrand: parsed.data.vehicleBrand ?? null,
        vehicleModel: parsed.data.vehicleModel ?? null,
        vehicleYear: parsed.data.vehicleYear ?? null,
        vehiclePlate: parsed.data.vehiclePlate ?? null,
        obleaStatus: parsed.data.obleaStatus ?? null,
        docsStatus: parsed.data.docsStatus ?? null,
        preferredWhen: parsed.data.preferredWhen ?? null,
        serviceInterest: parsed.data.serviceInterest,
        comments: parsed.data.comments ?? null,
        generatedMessage: parsed.data.generatedMessage,
        source: "Web",
        status: "NUEVO",
      },
    });

    return NextResponse.json({ ok: true, id: lead.id }, { status: 201 });
  } catch (error) {
    console.error("POST /api/leads error:", error);
    return NextResponse.json({ error: "Error al registrar consulta" }, { status: 500 });
  }
}
