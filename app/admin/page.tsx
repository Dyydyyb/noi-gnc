"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Wrench,
  Calendar,
  AlertTriangle,
  MessageSquareText,
  Receipt,
} from "lucide-react";
import { PeriodSelector, PeriodValue } from "@/components/admin/PeriodSelector";
import { ChartType, SwitchableChart } from "@/components/admin/SwitchableChart";
import { formatARS, formatDateAR, getExpirationStatus } from "@/lib/utils";

interface DashboardData {
  kpis: {
    ingresos: { value: number; delta: number };
    egresos: { value: number; delta: number };
    balance: { value: number; delta: number };
    clientes: { value: number; delta: number };
    trabajos: { value: number; delta: number };
    ticketPromedio: { value: number; delta: number };
    turnos: { value: number; delta: number };
    vencimientos30d: { value: number; delta: number };
    consultasNuevas: { value: number; delta: number };
  };
  charts: {
    timeSeries: Record<string, string | number>[];
    clientsOverTime: Record<string, string | number>[];
    topServices: Record<string, string | number>[];
    incomeByMethod: Record<string, string | number>[];
    expensesByCategory: Record<string, string | number>[];
    expirationsByMonth: Record<string, string | number>[];
    appointmentsByStatus: Record<string, string | number>[];
    leadFunnel: Record<string, string | number>[];
  };
  tables: {
    upcomingAppts: Array<{
      id: string;
      date: string;
      status: string;
      client: { name: string };
      vehicle: { plate: string; brand: string; model: string } | null;
      services: Array<{ service: { name: string } }>;
    }>;
    upcomingExpirations: Array<{
      id: string;
      expiresAt: string;
      service: { name: string };
      job: {
        client: { name: string; phone: string };
        vehicle: { plate: string; brand: string; model: string };
      };
    }>;
    recentJobs: Array<{
      id: string;
      date: string;
      totalPrice: number;
      status: string;
      client: { name: string };
      vehicle: { plate: string };
      items: Array<{ service: { name: string } }>;
    }>;
  };
  chartPrefs: Record<string, ChartType>;
}

export default function AdminDashboardPage() {
  const [period, setPeriod] = useState<PeriodValue>({ preset: "month" });
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [prefs, setPrefs] = useState<Record<string, ChartType>>({});
  const [serviceMetric, setServiceMetric] = useState<"cantidad" | "ingresos">("cantidad");

  const loadDashboard = useCallback(async (p: PeriodValue) => {
    setLoading(true);
    const params = new URLSearchParams({ preset: p.preset });
    if (p.date) params.set("date", p.date);
    if (p.from) params.set("from", p.from);
    if (p.to) params.set("to", p.to);

    try {
      const res = await fetch(`/api/admin/dashboard?${params.toString()}`);
      if (res.ok) {
        const json: DashboardData = await res.json();
        setData(json);
        setPrefs(json.chartPrefs || {});
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(period);
  }, [period, loadDashboard]);

  const handleChartTypeChange = async (chartId: string, chartType: ChartType) => {
    setPrefs((prev) => ({ ...prev, [chartId]: chartType }));
    await fetch("/api/admin/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chartId, chartType }),
    });
  };

  const kpiCards = data
    ? [
        {
          label: "Ingresos",
          value: formatARS(data.kpis.ingresos.value),
          delta: data.kpis.ingresos.delta,
          Icon: DollarSign,
          tone: "text-brand-green",
        },
        {
          label: "Egresos",
          value: formatARS(data.kpis.egresos.value),
          delta: data.kpis.egresos.delta,
          Icon: Receipt,
          tone: "text-brand-red",
        },
        {
          label: "Balance neto",
          value: formatARS(data.kpis.balance.value),
          delta: data.kpis.balance.delta,
          Icon: TrendingUp,
          tone: data.kpis.balance.value >= 0 ? "text-brand-green" : "text-brand-red",
          highlight: true,
        },
        {
          label: "Clientes atendidos",
          value: String(data.kpis.clientes.value),
          delta: data.kpis.clientes.delta,
          Icon: Users,
          tone: "text-brand-dark",
        },
        {
          label: "Trabajos",
          value: String(data.kpis.trabajos.value),
          delta: data.kpis.trabajos.delta,
          Icon: Wrench,
          tone: "text-brand-dark",
        },
        {
          label: "Ticket promedio",
          value: formatARS(data.kpis.ticketPromedio.value),
          delta: data.kpis.ticketPromedio.delta,
          Icon: DollarSign,
          tone: "text-brand-dark",
        },
        {
          label: "Turnos del período",
          value: String(data.kpis.turnos.value),
          delta: data.kpis.turnos.delta,
          Icon: Calendar,
          tone: "text-brand-dark",
        },
        {
          label: "Vencimientos (30d)",
          value: String(data.kpis.vencimientos30d.value),
          delta: null,
          Icon: AlertTriangle,
          tone: "text-brand-amber",
        },
        {
          label: "Consultas nuevas",
          value: String(data.kpis.consultasNuevas.value),
          delta: data.kpis.consultasNuevas.delta,
          Icon: MessageSquareText,
          tone: "text-brand-red",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-brand-dark">
            Dashboard General
          </h1>
          <p className="text-sm text-brand-text">
            Resumen operativo, comercial y financiero de Noi GNC SRL.
          </p>
        </div>
        <PeriodSelector value={period} onChange={setPeriod} />
      </div>

      {loading && !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 bg-white rounded-[8px] border border-black/10 animate-pulse" />
          ))}
        </div>
      ) : data ? (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {kpiCards.map((k) => {
              const Icon = k.Icon;
              return (
                <div
                  key={k.label}
                  className="bg-white rounded-[8px] border border-black/10 p-4 shadow-sm flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-brand-text block mb-1">
                      {k.label}
                    </span>
                    <span className={`font-display text-3xl font-extrabold tabular-nums ${k.tone}`}>
                      {k.value}
                    </span>
                    {k.delta !== null && (
                      <div className="flex items-center gap-1 mt-1 text-xs">
                        {k.delta >= 0 ? (
                          <TrendingUp className="w-3.5 h-3.5 text-brand-green" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5 text-brand-red" />
                        )}
                        <span className={k.delta >= 0 ? "text-brand-green font-semibold" : "text-brand-red font-semibold"}>
                          {k.delta >= 0 ? `+${k.delta}%` : `${k.delta}%`}
                        </span>
                        <span className="text-brand-text">vs. período ant.</span>
                      </div>
                    )}
                  </div>
                  <div className="w-11 h-11 rounded-[6px] bg-brand-light flex items-center justify-center shrink-0">
                    <Icon className={`w-5 h-5 ${k.tone}`} strokeWidth={1.8} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 9 Gráficos intercambiables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <SwitchableChart
              chartId="income-vs-expense"
              title="1. Ingresos vs. Egresos"
              data={data.charts.timeSeries}
              series={[
                { key: "ingresos", label: "Ingresos", color: "#1F7A3E" },
                { key: "egresos", label: "Egresos", color: "#B91C26" },
              ]}
              defaultType="bar"
              savedType={prefs["income-vs-expense"]}
              onTypeChange={handleChartTypeChange}
              valueFormatter={formatARS}
            />

            <SwitchableChart
              chartId="net-balance"
              title="2. Balance neto por período"
              data={data.charts.timeSeries}
              series={[{ key: "balance", label: "Balance neto", color: "#141414" }]}
              defaultType="area"
              savedType={prefs["net-balance"]}
              onTypeChange={handleChartTypeChange}
              valueFormatter={formatARS}
            />

            <SwitchableChart
              chartId="clients-over-time"
              title="3. Clientes atendidos"
              data={data.charts.clientsOverTime}
              series={[{ key: "clientes", label: "Clientes", color: "#B91C26" }]}
              defaultType="line"
              savedType={prefs["clients-over-time"]}
              onTypeChange={handleChartTypeChange}
            />

            <SwitchableChart
              chartId="top-services"
              title="4. Servicios más hechos"
              data={data.charts.topServices}
              series={[
                {
                  key: serviceMetric,
                  label: serviceMetric === "cantidad" ? "Cantidad" : "Ingresos",
                  color: "#B91C26",
                },
              ]}
              defaultType="horizontalBar"
              savedType={prefs["top-services"]}
              onTypeChange={handleChartTypeChange}
              valueFormatter={serviceMetric === "ingresos" ? formatARS : (v) => String(v)}
              headerRight={
                <div className="flex rounded-[6px] border border-black/15 overflow-hidden text-xs">
                  <button
                    type="button"
                    onClick={() => setServiceMetric("cantidad")}
                    className={`px-2.5 py-1 font-semibold ${
                      serviceMetric === "cantidad" ? "bg-brand-red text-white" : "bg-white text-brand-dark"
                    }`}
                  >
                    Por cantidad
                  </button>
                  <button
                    type="button"
                    onClick={() => setServiceMetric("ingresos")}
                    className={`px-2.5 py-1 font-semibold ${
                      serviceMetric === "ingresos" ? "bg-brand-red text-white" : "bg-white text-brand-dark"
                    }`}
                  >
                    Por ingresos
                  </button>
                </div>
              }
            />

            <SwitchableChart
              chartId="income-by-method"
              title="5. Ingresos por método de pago"
              data={data.charts.incomeByMethod}
              series={[{ key: "total", label: "Total", color: "#1F7A3E" }]}
              defaultType="donut"
              savedType={prefs["income-by-method"]}
              onTypeChange={handleChartTypeChange}
              valueFormatter={formatARS}
            />

            <SwitchableChart
              chartId="expenses-by-category"
              title="6. Egresos por categoría"
              data={data.charts.expensesByCategory}
              series={[{ key: "total", label: "Total", color: "#B91C26" }]}
              defaultType="pie"
              savedType={prefs["expenses-by-category"]}
              onTypeChange={handleChartTypeChange}
              valueFormatter={formatARS}
            />

            <SwitchableChart
              chartId="expirations-12m"
              title="7. Vencimientos próximos 12 meses"
              data={data.charts.expirationsByMonth}
              series={[{ key: "cantidad", label: "Vencimientos", color: "#B45309" }]}
              defaultType="bar"
              savedType={prefs["expirations-12m"]}
              onTypeChange={handleChartTypeChange}
            />

            <SwitchableChart
              chartId="appointments-status"
              title="8. Turnos por estado"
              data={data.charts.appointmentsByStatus}
              series={[{ key: "cantidad", label: "Turnos", color: "#141414" }]}
              defaultType="percent"
              savedType={prefs["appointments-status"]}
              onTypeChange={handleChartTypeChange}
            />

            <div className="lg:col-span-2">
              <SwitchableChart
                chartId="lead-funnel"
                title="9. Embudo de consultas web"
                data={data.charts.leadFunnel}
                series={[{ key: "cantidad", label: "Consultas", color: "#B91C26" }]}
                defaultType="bar"
                savedType={prefs["lead-funnel"]}
                onTypeChange={handleChartTypeChange}
              />
            </div>
          </div>

          {/* Tablas rápidas */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Próximos turnos */}
            <div className="bg-white rounded-[8px] border border-black/10 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-bold uppercase">Próximos turnos</h3>
                <Link href="/admin/turnos" className="text-xs font-semibold text-brand-red hover:underline">
                  Ver calendario
                </Link>
              </div>
              <div className="space-y-2.5 text-xs">
                {data.tables.upcomingAppts.length === 0 ? (
                  <p className="text-brand-text">Sin turnos próximos.</p>
                ) : (
                  data.tables.upcomingAppts.map((a) => (
                    <div key={a.id} className="p-2.5 rounded-[6px] bg-brand-light flex justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{a.client.name}</p>
                        <p className="text-brand-text truncate">
                          {a.vehicle ? `${a.vehicle.plate} · ` : ""}
                          {a.services.map((s) => s.service.name).join(", ")}
                        </p>
                      </div>
                      <span className="font-semibold text-brand-dark shrink-0">
                        {formatDateAR(a.date, "dd/MM HH:mm")}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Próximos vencimientos */}
            <div className="bg-white rounded-[8px] border border-black/10 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-bold uppercase">Próximos vencimientos</h3>
                <Link href="/admin/vencimientos" className="text-xs font-semibold text-brand-red hover:underline">
                  Ver todos
                </Link>
              </div>
              <div className="space-y-2.5 text-xs">
                {data.tables.upcomingExpirations.length === 0 ? (
                  <p className="text-brand-text">Sin vencimientos cercanos.</p>
                ) : (
                  data.tables.upcomingExpirations.map((v) => {
                    const st = getExpirationStatus(v.expiresAt);
                    return (
                      <div key={v.id} className="p-2.5 rounded-[6px] bg-brand-light flex justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold truncate">{v.job.client.name}</p>
                          <p className="text-brand-text truncate">
                            {v.job.vehicle.plate} · {v.service.name}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold h-fit shrink-0 ${
                            st.variant === "vencido"
                              ? "bg-brand-red text-white"
                              : st.variant === "por_vencer"
                              ? "bg-amber-600 text-white"
                              : "bg-brand-green text-white"
                          }`}
                        >
                          {formatDateAR(v.expiresAt)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Últimos trabajos */}
            <div className="bg-white rounded-[8px] border border-black/10 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-bold uppercase">Últimos trabajos</h3>
                <Link href="/admin/trabajos" className="text-xs font-semibold text-brand-red hover:underline">
                  Ver trabajos
                </Link>
              </div>
              <div className="space-y-2.5 text-xs">
                {data.tables.recentJobs.map((j) => (
                  <div key={j.id} className="p-2.5 rounded-[6px] bg-brand-light flex justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{j.client.name}</p>
                      <p className="text-brand-text truncate">
                        {j.vehicle.plate} · {j.items.map((i) => i.service.name).join(" + ")}
                      </p>
                    </div>
                    <span className="font-bold text-brand-dark shrink-0 tabular-nums">
                      {formatARS(j.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
