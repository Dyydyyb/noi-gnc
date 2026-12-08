import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDemoDashboard } from "@/lib/demo-store";
import {
  addDays,
  addMonths,
  endOfDay,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
} from "date-fns";
import { es } from "date-fns/locale";

function resolveRange(preset: string, dateParam?: string | null, fromParam?: string | null, toParam?: string | null) {
  const now = new Date();
  let start: Date;
  let end: Date;

  switch (preset) {
    case "today":
      start = startOfDay(now);
      end = endOfDay(now);
      break;
    case "week":
      start = startOfWeek(now, { weekStartsOn: 1 });
      end = endOfWeek(now, { weekStartsOn: 1 });
      break;
    case "year":
      start = startOfYear(now);
      end = endOfYear(now);
      break;
    case "date": {
      const target = dateParam ? new Date(`${dateParam}T12:00:00`) : now;
      start = startOfDay(target);
      end = endOfDay(target);
      break;
    }
    case "range": {
      start = fromParam ? startOfDay(new Date(`${fromParam}T00:00:00`)) : startOfMonth(now);
      end = toParam ? endOfDay(new Date(`${toParam}T23:59:59`)) : endOfDay(now);
      break;
    }
    case "month":
    default:
      start = startOfMonth(now);
      end = endOfMonth(now);
      break;
  }

  const durationMs = Math.max(86400000, end.getTime() - start.getTime());
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - durationMs);

  return { start, end, prevStart, prevEnd };
}

function pctDelta(curr: number, prev: number): number {
  if (prev === 0) return curr > 0 ? 100 : 0;
  return Math.round(((curr - prev) / prev) * 100);
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(getDemoDashboard());
  }

  try {

  const sp = req.nextUrl.searchParams;
  const preset = sp.get("preset") || "month";
  const { start, end, prevStart, prevEnd } = resolveRange(
    preset,
    sp.get("date"),
    sp.get("from"),
    sp.get("to")
  );

  const now = new Date();
  const in30Days = addDays(now, 30);
  const in12Months = addMonths(now, 12);

  const [
    currTx,
    prevTx,
    currJobs,
    prevJobs,
    currAppts,
    prevAppts,
    currLeads,
    prevLeads,
    expiringNext30Count,
    expirations12m,
    upcomingAppts,
    upcomingExpirations,
    recentJobs,
    userRow,
  ] = await Promise.all([
    prisma.transaction.findMany({ where: { date: { gte: start, lte: end } }, orderBy: { date: "asc" } }),
    prisma.transaction.findMany({ where: { date: { gte: prevStart, lte: prevEnd } } }),
    prisma.job.findMany({
      where: { date: { gte: start, lte: end } },
      include: { items: { include: { service: true } } },
    }),
    prisma.job.findMany({ where: { date: { gte: prevStart, lte: prevEnd } } }),
    prisma.appointment.findMany({ where: { date: { gte: start, lte: end } } }),
    prisma.appointment.findMany({ where: { date: { gte: prevStart, lte: prevEnd } } }),
    prisma.lead.findMany({ where: { createdAt: { gte: start, lte: end } } }),
    prisma.lead.findMany({ where: { createdAt: { gte: prevStart, lte: prevEnd } } }),
    prisma.jobItem.count({ where: { expiresAt: { gte: now, lte: in30Days } } }),
    prisma.jobItem.findMany({
      where: { expiresAt: { gte: startOfMonth(now), lte: in12Months } },
      select: { expiresAt: true },
    }),
    prisma.appointment.findMany({
      where: { date: { gte: startOfDay(now) }, status: { in: ["PENDIENTE", "CONFIRMADO"] } },
      include: {
        client: true,
        vehicle: true,
        services: { include: { service: true } },
      },
      orderBy: { date: "asc" },
      take: 6,
    }),
    prisma.jobItem.findMany({
      where: { expiresAt: { gte: subDays(now, 30), lte: in30Days } },
      include: {
        service: true,
        job: { include: { client: true, vehicle: true } },
      },
      orderBy: { expiresAt: "asc" },
      take: 6,
    }),
    prisma.job.findMany({
      include: {
        client: true,
        vehicle: true,
        items: { include: { service: true } },
      },
      orderBy: { date: "desc" },
      take: 6,
    }),
    session.user?.email
      ? prisma.user.findUnique({ where: { email: session.user.email }, select: { chartPrefs: true } })
      : null,
  ]);

  const ingresos = currTx.filter((t) => t.type === "INGRESO").reduce((s, t) => s + t.amount, 0);
  const egresos = currTx.filter((t) => t.type === "EGRESO").reduce((s, t) => s + t.amount, 0);
  const balance = ingresos - egresos;

  const prevIngresos = prevTx.filter((t) => t.type === "INGRESO").reduce((s, t) => s + t.amount, 0);
  const prevEgresos = prevTx.filter((t) => t.type === "EGRESO").reduce((s, t) => s + t.amount, 0);
  const prevBalance = prevIngresos - prevEgresos;

  const uniqueClients = new Set(currJobs.map((j) => j.clientId)).size;
  const prevUniqueClients = new Set(prevJobs.map((j) => j.clientId)).size;
  const jobsCount = currJobs.length;
  const prevJobsCount = prevJobs.length;
  const ticketAvg = jobsCount > 0 ? Math.round(currJobs.reduce((s, j) => s + j.totalPrice, 0) / jobsCount) : 0;
  const prevTicketAvg = prevJobsCount > 0 ? Math.round(prevJobs.reduce((s, j) => s + j.totalPrice, 0) / prevJobsCount) : 0;

  // 1 & 2: Ingresos vs Egresos & Balance neto en el tiempo (agrupado por día o mes según duración)
  const useMonths = end.getTime() - start.getTime() > 45 * 86400000;
  const timeBuckets = new Map<string, { name: string; ingresos: number; egresos: number; balance: number }>();

  for (const tx of currTx) {
    const key = useMonths ? format(tx.date, "MMM yy", { locale: es }) : format(tx.date, "dd/MM");
    if (!timeBuckets.has(key)) {
      timeBuckets.set(key, { name: key, ingresos: 0, egresos: 0, balance: 0 });
    }
    const b = timeBuckets.get(key)!;
    if (tx.type === "INGRESO") b.ingresos += tx.amount;
    else b.egresos += tx.amount;
    b.balance = b.ingresos - b.egresos;
  }
  const timeSeries = Array.from(timeBuckets.values());

  // 3: Clientes atendidos por período
  const clientBuckets = new Map<string, Set<string>>();
  for (const job of currJobs) {
    const key = useMonths ? format(job.date, "MMM yy", { locale: es }) : format(job.date, "dd/MM");
    if (!clientBuckets.has(key)) clientBuckets.set(key, new Set());
    clientBuckets.get(key)!.add(job.clientId);
  }
  const clientsOverTime = Array.from(clientBuckets.entries()).map(([name, set]) => ({
    name,
    clientes: set.size,
  }));

  // 4: Servicios más hechos (cantidad e ingresos)
  const svcMap = new Map<string, { name: string; cantidad: number; ingresos: number }>();
  for (const job of currJobs) {
    for (const item of job.items) {
      const sName = item.service.name;
      if (!svcMap.has(sName)) svcMap.set(sName, { name: sName, cantidad: 0, ingresos: 0 });
      const entry = svcMap.get(sName)!;
      entry.cantidad += 1;
      entry.ingresos += item.price;
    }
  }
  const topServices = Array.from(svcMap.values()).sort((a, b) => b.cantidad - a.cantidad);

  // 5: Ingresos por método de pago
  const pmMap = new Map<string, number>();
  for (const tx of currTx.filter((t) => t.type === "INGRESO")) {
    pmMap.set(tx.paymentMethod, (pmMap.get(tx.paymentMethod) || 0) + tx.amount);
  }
  const incomeByMethod = Array.from(pmMap.entries()).map(([name, total]) => ({ name, total }));

  // 6: Egresos por categoría
  const expMap = new Map<string, number>();
  for (const tx of currTx.filter((t) => t.type === "EGRESO")) {
    expMap.set(tx.category, (expMap.get(tx.category) || 0) + tx.amount);
  }
  const expensesByCategory = Array.from(expMap.entries()).map(([name, total]) => ({ name, total }));

  // 7: Vencimientos próximos 12 meses
  const expMonthMap = new Map<string, number>();
  for (let i = 0; i < 12; i++) {
    const mDate = addMonths(startOfMonth(now), i);
    expMonthMap.set(format(mDate, "MMM yy", { locale: es }), 0);
  }
  for (const ex of expirations12m) {
    if (!ex.expiresAt) continue;
    const key = format(ex.expiresAt, "MMM yy", { locale: es });
    if (expMonthMap.has(key)) expMonthMap.set(key, (expMonthMap.get(key) || 0) + 1);
  }
  const expirationsByMonth = Array.from(expMonthMap.entries()).map(([name, cantidad]) => ({
    name,
    cantidad,
  }));

  // 8: Turnos por estado
  const apptStatusMap = new Map<string, number>();
  for (const a of currAppts) {
    apptStatusMap.set(a.status, (apptStatusMap.get(a.status) || 0) + 1);
  }
  const appointmentsByStatus = Array.from(apptStatusMap.entries()).map(([name, cantidad]) => ({
    name,
    cantidad,
  }));

  // 9: Embudo de consultas web (all leads in period or total funnel)
  const allLeads = await prisma.lead.findMany({ select: { status: true } });
  const leadStatuses = ["NUEVO", "CONTACTADO", "TURNO_ASIGNADO", "CERRADO", "PERDIDO"];
  const leadFunnel = leadStatuses.map((st) => ({
    name: st.replace("_", " "),
    cantidad: allLeads.filter((l) => l.status === st).length,
  }));

  let chartPrefs = {};
  try {
    chartPrefs = userRow?.chartPrefs ? JSON.parse(userRow.chartPrefs) : {};
  } catch {
    chartPrefs = {};
  }

  return NextResponse.json({
    kpis: {
      ingresos: { value: ingresos, delta: pctDelta(ingresos, prevIngresos) },
      egresos: { value: egresos, delta: pctDelta(egresos, prevEgresos) },
      balance: { value: balance, delta: pctDelta(balance, prevBalance) },
      clientes: { value: uniqueClients, delta: pctDelta(uniqueClients, prevUniqueClients) },
      trabajos: { value: jobsCount, delta: pctDelta(jobsCount, prevJobsCount) },
      ticketPromedio: { value: ticketAvg, delta: pctDelta(ticketAvg, prevTicketAvg) },
      turnos: { value: currAppts.length, delta: pctDelta(currAppts.length, prevAppts.length) },
      vencimientos30d: { value: expiringNext30Count, delta: 0 },
      consultasNuevas: {
        value: currLeads.filter((l) => l.status === "NUEVO").length,
        delta: pctDelta(currLeads.length, prevLeads.length),
      },
    },
    charts: {
      timeSeries,
      clientsOverTime,
      topServices,
      incomeByMethod,
      expensesByCategory,
      expirationsByMonth,
      appointmentsByStatus,
      leadFunnel,
    },
    tables: {
      upcomingAppts,
      upcomingExpirations,
      recentJobs,
    },
    chartPrefs,
  });
  } catch (err) {
    console.warn("Dashboard DB fallback:", err);
    return NextResponse.json(getDemoDashboard());
  }
}
