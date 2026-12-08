import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const user = await prisma.user.findUnique({
    where: { email },
    select: { chartPrefs: true },
  });
  let prefs = {};
  try {
    prefs = user?.chartPrefs ? JSON.parse(user.chartPrefs) : {};
  } catch {
    prefs = {};
  }
  return NextResponse.json({ chartPrefs: prefs });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = await req.json();
  const { chartId, chartType } = body as { chartId?: string; chartType?: string };
  if (!chartId || !chartType) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { chartPrefs: true },
  });
  let prefs: Record<string, string> = {};
  try {
    prefs = user?.chartPrefs ? JSON.parse(user.chartPrefs) : {};
  } catch {
    prefs = {};
  }
  prefs[chartId] = chartType;

  await prisma.user.update({
    where: { email },
    data: { chartPrefs: JSON.stringify(prefs) },
  });

  return NextResponse.json({ ok: true, chartPrefs: prefs });
}
