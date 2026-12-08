"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageCircle, CheckCircle2, Calendar } from "lucide-react";
import { formatDateAR, getExpirationStatus } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/config";

interface ExpirationItem {
  id: string;
  expiresAt: string;
  service: { id: string; name: string };
  job: {
    client: {
      id: string;
      name: string;
      phone: string;
      reminders: Array<{ sentAt: string | null; serviceId: string }>;
    };
    vehicle: { id: string; plate: string; brand: string; model: string };
  };
}

export default function VencimientosPage() {
  const [filter, setFilter] = useState("todos");
  const [items, setItems] = useState<ExpirationItem[]>([]);
  const [template, setTemplate] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"lista" | "mes">("lista");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/expirations?filter=${filter}`);
    if (res.ok) {
      const json = await res.json();
      setItems(json.items);
      setTemplate(json.template);
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const buildReminderMsg = (item: ExpirationItem) => {
    const base =
      template ||
      "Hola {{nombre}}! Te escribimos de Noi GNC. Tu {{servicio}} del {{vehiculo}} ({{dominio}}) vence el {{fecha}}. ¿Querés que te reservemos un turno?";
    return base
      .replace("{{nombre}}", item.job.client.name)
      .replace("{{servicio}}", item.service.name)
      .replace("{{vehiculo}}", `${item.job.vehicle.brand} ${item.job.vehicle.model}`)
      .replace("{{dominio}}", item.job.vehicle.plate)
      .replace("{{fecha}}", formatDateAR(item.expiresAt));
  };

  const markSent = async (item: ExpirationItem) => {
    await fetch("/api/admin/expirations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: item.job.client.id,
        vehicleId: item.job.vehicle.id,
        serviceId: item.service.id,
        dueDate: item.expiresAt,
      }),
    });
    load();
  };

  const groupedByMonth = items.reduce<Record<string, ExpirationItem[]>>((acc, item) => {
    const key = formatDateAR(item.expiresAt, "MMMM yyyy");
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
            Vencimientos
          </h1>
          <p className="text-sm text-brand-text">
            Seguimiento de obleas, pruebas hidráulicas y recordatorios por WhatsApp.
          </p>
        </div>

        <div className="flex rounded-[6px] border border-black/15 overflow-hidden text-xs bg-white self-start">
          <button
            type="button"
            onClick={() => setViewMode("lista")}
            className={`px-3 py-2 font-semibold ${
              viewMode === "lista" ? "bg-brand-dark text-white" : "text-brand-dark"
            }`}
          >
            Vista lista
          </button>
          <button
            type="button"
            onClick={() => setViewMode("mes")}
            className={`px-3 py-2 font-semibold inline-flex items-center gap-1 ${
              viewMode === "mes" ? "bg-brand-dark text-white" : "text-brand-dark"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Por mes</span>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "todos", label: "Todos" },
          { id: "vencidos", label: "Vencidos" },
          { id: "30d", label: "Próximos 30 días" },
          { id: "60d", label: "Próximos 60 días" },
          { id: "90d", label: "Próximos 90 días" },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-2 rounded-[6px] text-xs font-semibold transition-colors ${
              filter === f.id
                ? "bg-brand-red text-white"
                : "bg-white border border-black/10 text-brand-dark hover:bg-black/5"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-8 bg-white rounded-[8px] border border-black/10 text-center text-sm text-brand-text">
          Cargando vencimientos...
        </div>
      ) : viewMode === "mes" ? (
        <div className="space-y-4">
          {Object.entries(groupedByMonth).map(([month, list]) => (
            <div key={month} className="bg-white rounded-[8px] border border-black/10 p-4 shadow-sm">
              <h2 className="font-display text-xl font-bold uppercase mb-3 capitalize">
                {month} ({list.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {list.map((item) => {
                  const st = getExpirationStatus(item.expiresAt);
                  return (
                    <div key={item.id} className="p-3 rounded-[6px] bg-brand-light border border-black/5 text-xs space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <p className="font-semibold text-brand-dark">{item.job.client.name}</p>
                          <p className="text-brand-text">
                            {item.job.vehicle.plate} · {item.service.name}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            st.variant === "vencido"
                              ? "bg-brand-red text-white"
                              : st.variant === "por_vencer"
                              ? "bg-amber-600 text-white"
                              : "bg-brand-green text-white"
                          }`}
                        >
                          {formatDateAR(item.expiresAt)}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={buildWhatsAppUrl(buildReminderMsg(item))}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-1.5 px-2 rounded bg-brand-whatsapp text-brand-dark font-bold text-center inline-flex items-center justify-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Recordar</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => markSent(item)}
                          className="py-1.5 px-2 rounded border border-black/15 bg-white hover:bg-black/5 font-semibold"
                        >
                          Marcar enviado
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[8px] border border-black/10 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-brand-light text-xs uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Vehículo</th>
                  <th className="py-3 px-4">Servicio</th>
                  <th className="py-3 px-4">Vencimiento</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Recordatorio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/8">
                {items.map((item) => {
                  const st = getExpirationStatus(item.expiresAt);
                  const sent = item.job.client.reminders.find((r) => r.serviceId === item.service.id);
                  return (
                    <tr key={item.id} className="hover:bg-brand-light/40">
                      <td className="py-3 px-4">
                        <div className="font-semibold">{item.job.client.name}</div>
                        <div className="text-xs text-brand-text">{item.job.client.phone}</div>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <span className="font-semibold">{item.job.vehicle.plate}</span> ·{" "}
                        {item.job.vehicle.brand} {item.job.vehicle.model}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium">{item.service.name}</td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        {formatDateAR(item.expiresAt)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-semibold ${
                            st.variant === "vencido"
                              ? "bg-brand-red text-white"
                              : st.variant === "por_vencer"
                              ? "bg-amber-600 text-white"
                              : "bg-brand-green text-white"
                          }`}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {sent?.sentAt && (
                            <span className="text-[11px] text-brand-green font-medium inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {formatDateAR(sent.sentAt)}
                            </span>
                          )}
                          <a
                            href={buildWhatsAppUrl(buildReminderMsg(item))}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-[6px] bg-brand-whatsapp text-brand-dark text-xs font-bold inline-flex items-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Recordar por WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => markSent(item)}
                            className="px-2.5 py-1.5 rounded-[6px] border border-black/15 text-xs font-semibold hover:bg-brand-light"
                          >
                            Marcar enviado
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
