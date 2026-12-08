"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageCircle, CalendarPlus } from "lucide-react";
import { formatDateAR } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/config";

interface LeadRow {
  id: string;
  name: string;
  phone: string | null;
  vehicleBrand: string | null;
  vehicleModel: string | null;
  vehicleYear: string | null;
  vehiclePlate: string | null;
  obleaStatus: string | null;
  docsStatus: string | null;
  preferredWhen: string | null;
  serviceInterest: string;
  comments: string | null;
  status: string;
  createdAt: string;
}

const COLUMNS = [
  { id: "NUEVO", label: "Nuevo", color: "border-t-brand-red" },
  { id: "CONTACTADO", label: "Contactado", color: "border-t-amber-600" },
  { id: "TURNO_ASIGNADO", label: "Turno asignado", color: "border-t-brand-green" },
  { id: "CERRADO", label: "Cerrado", color: "border-t-brand-dark" },
  { id: "PERDIDO", label: "Perdido", color: "border-t-gray-400" },
];

export default function ConsultasPage() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [template, setTemplate] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/leads");
    if (res.ok) {
      const json = await res.json();
      setLeads(json.leads);
      setTemplate(json.template);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const moveLead = async (id: string, status: string) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  const convertLead = async (id: string) => {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ convertToClientAndAppt: true }),
    });
    if (res.ok) {
      load();
      alert("Consulta convertida en cliente y turno pendiente.");
    }
  };

  const buildReplyMsg = (l: LeadRow) => {
    const base =
      template ||
      "Hola {{nombre}}! Gracias por comunicarte con Noi GNC. Recibimos tu consulta por {{servicio}} para tu {{vehiculo}}.";
    return base
      .replace("{{nombre}}", l.name)
      .replace("{{servicio}}", l.serviceInterest)
      .replace("{{vehiculo}}", [l.vehicleBrand, l.vehicleModel, l.vehicleYear].filter(Boolean).join(" ") || "vehículo");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
          Consultas Web (Leads)
        </h1>
        <p className="text-sm text-brand-text">
          Arrastrá las tarjetas entre columnas o convertí una consulta en cliente + turno con un clic.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
        {COLUMNS.map((col) => {
          const colLeads = leads.filter((l) => l.status === col.id);
          return (
            <div
              key={col.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedId) {
                  moveLead(draggedId, col.id);
                  setDraggedId(null);
                }
              }}
              className={`bg-white rounded-[8px] border border-black/10 border-t-4 ${col.color} p-3 min-h-[320px] shadow-sm`}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-lg font-bold uppercase">{col.label}</h2>
                <span className="text-xs font-bold bg-brand-light px-2 py-0.5 rounded">
                  {colLeads.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {colLeads.map((l) => (
                  <div
                    key={l.id}
                    draggable
                    onDragStart={() => setDraggedId(l.id)}
                    className="p-3 rounded-[6px] bg-brand-light border border-black/8 cursor-grab active:cursor-grabbing space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-start gap-1">
                      <span className="font-bold text-brand-dark">{l.name}</span>
                      <span className="text-[10px] text-brand-text">
                        {formatDateAR(l.createdAt, "dd/MM")}
                      </span>
                    </div>
                    <p className="font-semibold text-brand-red">{l.serviceInterest}</p>
                    <p className="text-brand-text">
                      {[l.vehicleBrand, l.vehicleModel, l.vehicleYear].filter(Boolean).join(" ")}{" "}
                      {l.vehiclePlate ? `(${l.vehiclePlate})` : ""}
                    </p>
                    {l.obleaStatus && (
                      <p className="text-[11px] text-brand-text">Oblea: {l.obleaStatus}</p>
                    )}

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <a
                        href={buildWhatsAppUrl(buildReplyMsg(l))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 rounded bg-brand-whatsapp text-brand-dark font-bold inline-flex items-center gap-1"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>Responder</span>
                      </a>
                      {col.id !== "TURNO_ASIGNADO" && col.id !== "CERRADO" && (
                        <button
                          type="button"
                          onClick={() => convertLead(l.id)}
                          className="px-2 py-1 rounded bg-brand-dark text-white font-semibold inline-flex items-center gap-1"
                        >
                          <CalendarPlus className="w-3 h-3" />
                          <span>Crear turno</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
