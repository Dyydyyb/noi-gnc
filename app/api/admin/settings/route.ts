import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const fallback = {
    settings: [{ key: "businessHours", value: JSON.stringify({ enabled: false, note: "" }) }],
    templates: [
      {
        id: "tpl-1",
        key: "recordatorio_vencimiento",
        name: "Recordatorio de vencimiento",
        content:
          "Hola {{nombre}}! Te escribimos de Noi GNC. Tu {{servicio}} del {{vehiculo}} ({{dominio}}) vence el {{fecha}}. ¿Querés que te reservemos un turno?",
      },
      {
        id: "tpl-2",
        key: "confirmacion_turno",
        name: "Confirmación de turno",
        content:
          "Hola {{nombre}}! Confirmamos tu turno en Noi GNC para el {{fecha}} a las {{hora}} ({{servicio}} - {{vehiculo}}).",
      },
    ],
    users: [
      { id: "demo-admin", name: "Administrador Noi GNC", email: "admin@noignc.com.ar", role: "ADMIN" },
    ],
  };

  if (!process.env.DATABASE_URL) return NextResponse.json(fallback);

  try {
    const [settings, templates, users] = await Promise.all([
      prisma.setting.findMany(),
      prisma.messageTemplate.findMany({ orderBy: { key: "asc" } }),
      prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    return NextResponse.json({ settings, templates, users });
  } catch {
    return NextResponse.json(fallback);
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();

  if (body.settingKey && body.settingValue !== undefined) {
    await prisma.setting.upsert({
      where: { key: body.settingKey },
      update: { value: JSON.stringify(body.settingValue) },
      create: { key: body.settingKey, value: JSON.stringify(body.settingValue) },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.templateId && body.templateContent !== undefined) {
    await prisma.messageTemplate.update({
      where: { id: body.templateId },
      data: { content: body.templateContent },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.newPassword) {
    const email = session.user?.email;
    if (!email) return NextResponse.json({ error: "Usuario no identificado" }, { status: 400 });
    const hash = await bcrypt.hash(String(body.newPassword), 10);
    await prisma.user.update({ where: { email }, data: { passwordHash: hash } });
    return NextResponse.json({ ok: true });
  }

  if (body.newUser) {
    const hash = await bcrypt.hash(String(body.newUser.password), 10);
    const created = await prisma.user.create({
      data: {
        name: body.newUser.name,
        email: String(body.newUser.email).toLowerCase(),
        passwordHash: hash,
        role: body.newUser.role || "OPERADOR",
      },
      select: { id: true, name: true, email: true, role: true },
    });
    return NextResponse.json(created, { status: 201 });
  }

  return NextResponse.json({ error: "Acción no reconocida" }, { status: 400 });
}
