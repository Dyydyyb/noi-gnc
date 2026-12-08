import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { demoJobs } from "@/lib/demo-store";
import { addMonths } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  if (!process.env.DATABASE_URL) return NextResponse.json(demoJobs);

  try {
    const status = req.nextUrl.searchParams.get("status") || "";
    const jobs = await prisma.job.findMany({
      where: status ? { status } : {},
      include: {
        client: true,
        vehicle: true,
        items: { include: { service: true } },
      },
      orderBy: { date: "desc" },
      take: 150,
    });

    return NextResponse.json(jobs);
  } catch {
    return NextResponse.json(demoJobs);
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const jobDate = body.date ? new Date(body.date) : new Date();
  const serviceIds: string[] = Array.isArray(body.serviceIds) ? body.serviceIds : [];

  if (!body.clientId || !body.vehicleId || serviceIds.length === 0) {
    return NextResponse.json(
      { error: "Cliente, vehículo y al menos un servicio son obligatorios" },
      { status: 400 }
    );
  }

  const services = await prisma.service.findMany({ where: { id: { in: serviceIds } } });
  const totalPrice =
    body.totalPrice !== undefined && body.totalPrice !== ""
      ? Number(body.totalPrice)
      : services.reduce((s, sv) => s + (sv.basePrice ?? 0), 0);

  const materialCost =
    body.materialCost !== undefined && body.materialCost !== ""
      ? Number(body.materialCost)
      : services.reduce((s, sv) => s + (sv.estimatedCost ?? 0), 0);

  const status = body.status || "PENDIENTE";
  const paymentMethod = body.paymentMethod || "EFECTIVO";

  const job = await prisma.job.create({
    data: {
      clientId: body.clientId,
      vehicleId: body.vehicleId,
      date: jobDate,
      totalPrice,
      materialCost,
      paymentMethod,
      status,
      technician: body.technician || null,
      notes: body.notes || null,
      items: {
        create: services.map((sv) => ({
          serviceId: sv.id,
          price: sv.basePrice ?? 0,
          expiresAt:
            (status === "FINALIZADO" || status === "COBRADO") && sv.validityMonths
              ? addMonths(jobDate, sv.validityMonths)
              : sv.validityMonths
              ? addMonths(jobDate, sv.validityMonths)
              : null,
        })),
      },
    },
    include: {
      client: true,
      vehicle: true,
      items: { include: { service: true } },
    },
  });

  if (status === "COBRADO" && totalPrice > 0) {
    await prisma.transaction.create({
      data: {
        type: "INGRESO",
        category: services[0]?.name || "Trabajo GNC",
        amount: totalPrice,
        date: jobDate,
        paymentMethod,
        description: `Trabajo ${services.map((s) => s.name).join(" + ")} - ${job.vehicle.plate}`,
        jobId: job.id,
      },
    });
  }

  return NextResponse.json(job, { status: 201 });
}
