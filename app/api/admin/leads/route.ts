import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { demoLeads } from "@/lib/demo-store";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const fallback = {
    leads: demoLeads,
    template:
      "Hola {{nombre}}! Gracias por comunicarte con Noi GNC. Recibimos tu consulta por {{servicio}} para tu {{vehiculo}}.",
  };
  if (!process.env.DATABASE_URL) return NextResponse.json(fallback);

  try {
    const [leads, template] = await Promise.all([
      prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.messageTemplate.findUnique({ where: { key: "respuesta_consulta" } }),
    ]);

    return NextResponse.json({ leads, template: template?.content || "" });
  } catch {
    return NextResponse.json(fallback);
  }
}
