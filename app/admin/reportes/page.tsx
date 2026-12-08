"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";

function downloadCsv(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const escape = (v: string | number | null | undefined) => {
    const s = String(v ?? "").replace(/"/g, '""');
    return `"${s}"`;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportesPage() {
  const [busy, setBusy] = useState<string | null>(null);

  const exportClients = async () => {
    setBusy("clientes");
    const res = await fetch("/api/admin/clients?limit=100");
    const json = await res.json();
    downloadCsv(
      "noi-gnc-clientes.csv",
      ["Nombre", "Teléfono", "DNI", "Email", "Vehículos"],
      json.clients.map((c: { name: string; phone: string; dni: string | null; email: string | null; vehicles: { plate: string }[] }) => [
        c.name,
        c.phone,
        c.dni,
        c.email,
        c.vehicles.map((v) => v.plate).join(" | "),
      ])
    );
    setBusy(null);
  };

  const exportExpirations = async () => {
    setBusy("vencimientos");
    const res = await fetch("/api/admin/expirations?filter=todos");
    const json = await res.json();
    downloadCsv(
      "noi-gnc-vencimientos.csv",
      ["Cliente", "Teléfono", "Dominio", "Servicio", "Vencimiento"],
      json.items.map((i: { expiresAt: string; service: { name: string }; job: { client: { name: string; phone: string }; vehicle: { plate: string } } }) => [
        i.job.client.name,
        i.job.client.phone,
        i.job.vehicle.plate,
        i.service.name,
        i.expiresAt.slice(0, 10),
      ])
    );
    setBusy(null);
  };

  const exportJobs = async () => {
    setBusy("trabajos");
    const res = await fetch("/api/admin/jobs");
    const json = await res.json();
    downloadCsv(
      "noi-gnc-trabajos.csv",
      ["Fecha", "Cliente", "Dominio", "Servicios", "Total", "Estado"],
      json.map((j: { date: string; totalPrice: number; status: string; client: { name: string }; vehicle: { plate: string }; items: { service: { name: string } }[] }) => [
        j.date.slice(0, 10),
        j.client.name,
        j.vehicle.plate,
        j.items.map((x) => x.service.name).join(" + "),
        j.totalPrice,
        j.status,
      ])
    );
    setBusy(null);
  };

  const exportFinances = async () => {
    setBusy("finanzas");
    const res = await fetch("/api/admin/transactions?preset=year");
    const json = await res.json();
    downloadCsv(
      "noi-gnc-finanzas.csv",
      ["Fecha", "Tipo", "Categoría", "Descripción", "Método", "Monto"],
      json.transactions.map((t: { date: string; type: string; category: string; description: string; paymentMethod: string; amount: number }) => [
        t.date.slice(0, 10),
        t.type,
        t.category,
        t.description,
        t.paymentMethod,
        t.amount,
      ])
    );
    setBusy(null);
  };

  const exportAppointments = async () => {
    setBusy("turnos");
    const res = await fetch("/api/admin/appointments");
    const json = await res.json();
    downloadCsv(
      "noi-gnc-turnos.csv",
      ["Fecha", "Cliente", "Dominio", "Estado", "Servicios"],
      json.appointments.map((a: { date: string; status: string; client: { name: string }; vehicle: { plate: string } | null; services: { service: { name: string } }[] }) => [
        a.date.slice(0, 16),
        a.client.name,
        a.vehicle?.plate || "",
        a.status,
        a.services.map((s) => s.service.name).join(" + "),
      ])
    );
    setBusy(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
            Reportes y Exportación
          </h1>
          <p className="text-sm text-brand-text">
            Descargá listados en CSV compatibles con Excel o imprimí el reporte en PDF.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[44px] px-4 py-2.5 rounded-[6px] bg-brand-dark text-white text-sm font-semibold inline-flex items-center gap-2 self-start no-print"
        >
          <Printer className="w-4 h-4" />
          <span>Imprimir / Guardar PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 no-print">
        {[
          { id: "clientes", title: "Clientes y vehículos", desc: "Base completa con teléfonos y dominios.", fn: exportClients },
          { id: "vencimientos", title: "Vencimientos", desc: "Listado de obleas y pruebas hidráulicas.", fn: exportExpirations },
          { id: "trabajos", title: "Trabajos realizados", desc: "Historial de servicios, montos y estados.", fn: exportJobs },
          { id: "finanzas", title: "Finanzas del año", desc: "Ingresos y egresos detallados.", fn: exportFinances },
          { id: "turnos", title: "Agenda de turnos", desc: "Turnos programados e históricos.", fn: exportAppointments },
        ].map((r) => (
          <div key={r.id} className="bg-white rounded-[8px] border border-black/10 p-5 shadow-sm flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold uppercase mb-1">{r.title}</h2>
              <p className="text-xs text-brand-text">{r.desc}</p>
            </div>
            <button
              type="button"
              disabled={busy === r.id}
              onClick={r.fn}
              className="w-full min-h-[40px] px-3 py-2 rounded-[6px] bg-brand-red hover:bg-brand-red-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{busy === r.id ? "Exportando..." : "Exportar CSV"}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
