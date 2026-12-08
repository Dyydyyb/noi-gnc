"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import classicThemePlugin from "@fullcalendar/react/themes/classic";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import listPlugin from "@fullcalendar/react/list";
import multiMonthPlugin from "@fullcalendar/react/multimonth";
import interactionPlugin from "@fullcalendar/react/interaction";
import esLocale from "@fullcalendar/react/locales/es";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";
import { Plus, MessageCircle, Wrench, AlertTriangle, X } from "lucide-react";
import { formatDateAR } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/config";

interface ServiceOpt {
  id: string;
  name: string;
  color: string;
  durationMin: number;
}

interface ClientOpt {
  id: string;
  name: string;
  phone: string;
  vehicles: Array<{ id: string; plate: string; brand: string; model: string }>;
}

interface ApptRow {
  id: string;
  date: string;
  durationMin: number;
  status: string;
  notes: string | null;
  clientId: string;
  vehicleId: string | null;
  client: { id: string; name: string; phone: string };
  vehicle: { id: string; plate: string; brand: string; model: string } | null;
  services: Array<{ service: ServiceOpt }>;
}

const STATUS_COLORS: Record<string, string> = {
  PENDIENTE: "#B45309",
  CONFIRMADO: "#1F7A3E",
  REALIZADO: "#141414",
  CANCELADO: "#6B7280",
  AUSENTE: "#B91C26",
};

export default function TurnosPage() {
  const calendarRef = useRef<React.ComponentRef<typeof FullCalendar>>(null);
  const [appointments, setAppointments] = useState<ApptRow[]>([]);
  const [services, setServices] = useState<ServiceOpt[]>([]);
  const [clients, setClients] = useState<ClientOpt[]>([]);
  const [template, setTemplate] = useState("");
  const [overlapBanner, setOverlapBanner] = useState(false);

  const [selectedAppt, setSelectedAppt] = useState<ApptRow | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    clientId: "",
    vehicleId: "",
    date: new Date().toISOString().slice(0, 16),
    durationMin: 60,
    status: "CONFIRMADO",
    serviceIds: [] as string[],
    notes: "",
  });

  const loadAll = useCallback(async () => {
    const [aRes, sRes, cRes] = await Promise.all([
      fetch("/api/admin/appointments"),
      fetch("/api/admin/services"),
      fetch("/api/admin/clients?limit=100"),
    ]);
    if (aRes.ok) {
      const aj = await aRes.json();
      setAppointments(aj.appointments);
      setTemplate(aj.template);
    }
    if (sRes.ok) setServices(await sRes.json());
    if (cRes.ok) {
      const cj = await cRes.json();
      setClients(cj.clients);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const events = appointments.map((a) => {
    const start = new Date(a.date);
    const end = new Date(start.getTime() + a.durationMin * 60000);
    const mainColor =
      a.status === "CANCELADO" || a.status === "AUSENTE"
        ? STATUS_COLORS[a.status]
        : a.services[0]?.service.color || STATUS_COLORS[a.status] || "#B91C26";

    return {
      id: a.id,
      title: `${a.client.name}${a.vehicle ? ` (${a.vehicle.plate})` : ""} · ${
        a.services.map((s) => s.service.name).join(", ") || "Turno"
      }`,
      start: start.toISOString(),
      end: end.toISOString(),
      backgroundColor: mainColor,
      borderColor: mainColor,
      extendedProps: { appt: a, pillColor: mainColor },
    };
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setOverlapBanner(false);
    const res = await fetch("/api/admin/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.overlapWarning) setOverlapBanner(true);
      setShowCreate(false);
      loadAll();
    }
  };

  const handleDrop = async (info: { event: { id: string; start: Date | null } }) => {
    if (!info.event.start) return;
    await fetch(`/api/admin/appointments/${info.event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: info.event.start.toISOString() }),
    });
    loadAll();
  };

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setSelectedAppt(null);
    loadAll();
  };

  const handleConvertToJob = async (id: string) => {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ convertToJob: true, cobrado: true, paymentMethod: "EFECTIVO" }),
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || "No se pudo convertir en trabajo");
      return;
    }
    setSelectedAppt(null);
    loadAll();
    alert("Turno convertido en trabajo cobrado e ingreso registrado en Finanzas.");
  };

  const selectedClientObj = clients.find((c) => c.id === form.clientId);

  const buildConfirmMsg = (a: ApptRow) => {
    const base =
      template ||
      "Hola {{nombre}}! Confirmamos tu turno en Noi GNC para el {{fecha}} a las {{hora}} ({{servicio}} - {{vehiculo}}).";
    return base
      .replace("{{nombre}}", a.client.name)
      .replace("{{fecha}}", formatDateAR(a.date, "dd/MM/yyyy"))
      .replace("{{hora}}", formatDateAR(a.date, "HH:mm"))
      .replace("{{servicio}}", a.services.map((s) => s.service.name).join(" + ") || "GNC")
      .replace("{{vehiculo}}", a.vehicle ? `${a.vehicle.brand} ${a.vehicle.model} (${a.vehicle.plate})` : "tu vehículo");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">
            Calendario de Turnos
          </h1>
          <p className="text-xs text-brand-text">
            Vistas Día, Semana, Mes, Año y Agenda. Arrastrá para reprogramar o hacé clic en un turno.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            aria-label="Ir a fecha puntual"
            onChange={(e) => {
              if (e.target.value) calendarRef.current?.getApi().gotoDate(e.target.value);
            }}
            className="min-h-[38px] px-2.5 rounded-[6px] border border-black/15 bg-white text-xs"
          />
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-[6px] bg-brand-red hover:bg-brand-red-hover text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo turno</span>
          </button>
        </div>
      </div>

      {/* Leyenda de colores */}
      <div className="bg-white rounded-[8px] border border-black/10 px-3.5 py-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium shadow-sm">
        <span className="font-bold uppercase tracking-wider text-brand-text">Referencias:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-brand-red" /> Oblea GNC
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-brand-dark" /> Prueba hidráulica
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-brand-green" /> Instalación / Confirmado
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-brand-graphite" /> Electrónica / Válvula
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-gray-500" /> Cancelado / Ausente
        </span>
      </div>

      {overlapBanner && (
        <div className="p-2.5 rounded-[6px] bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Aviso: el turno creado se superpone con otro turno existente en el mismo horario.
          </span>
          <button type="button" onClick={() => setOverlapBanner(false)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white rounded-[8px] border border-black/10 p-3 sm:p-4 shadow-sm noi-calendar-wrapper">
        <FullCalendar
          ref={calendarRef}
          plugins={[classicThemePlugin, dayGridPlugin, timeGridPlugin, listPlugin, multiMonthPlugin, interactionPlugin]}
          locale={esLocale}
          initialView="dayGridMonth"
          eventDisplay="block"
          dayMaxEvents={2}
          moreLinkText={(n) => `+${n} más`}
          height={580}
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "timeGridDay,timeGridWeek,dayGridMonth,multiMonthYear,listWeek",
          }}
          editable
          selectable
          events={events}
          eventContent={(arg) => (
            <div
              className="w-full px-1.5 py-0.5 rounded-[4px] text-[11px] font-semibold text-white truncate"
              style={{ backgroundColor: (arg.event.extendedProps.pillColor as string) || "#B91C26" }}
              title={arg.event.title}
            >
              {arg.timeText ? `${arg.timeText} ` : ""}
              {arg.event.title}
            </div>
          )}
          eventDrop={handleDrop}
          select={(info) => {
            setForm((f) => ({ ...f, date: info.startStr.slice(0, 16) }));
            setShowCreate(true);
          }}
          eventClick={(info) => {
            const appt = info.event.extendedProps.appt as ApptRow;
            setSelectedAppt(appt);
          }}
        />
      </div>

      {/* Modal detalle turno */}
      {selectedAppt && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[8px] max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase">{selectedAppt.client.name}</h2>
                <p className="text-xs text-brand-text">
                  {formatDateAR(selectedAppt.date, "dd/MM/yyyy HH:mm")} · {selectedAppt.durationMin} min
                </p>
              </div>
              <button type="button" onClick={() => setSelectedAppt(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-sm space-y-1 bg-brand-light p-3 rounded-[6px]">
              <p>
                <strong>Vehículo:</strong>{" "}
                {selectedAppt.vehicle
                  ? `${selectedAppt.vehicle.plate} (${selectedAppt.vehicle.brand} ${selectedAppt.vehicle.model})`
                  : "Sin vehículo"}
              </p>
              <p>
                <strong>Servicios:</strong>{" "}
                {selectedAppt.services.map((s) => s.service.name).join(", ") || "—"}
              </p>
              <p>
                <strong>Estado actual:</strong> {selectedAppt.status}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {["PENDIENTE", "CONFIRMADO", "CANCELADO", "AUSENTE"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(selectedAppt.id, st)}
                  className={`py-2 px-3 rounded-[6px] border font-semibold ${
                    selectedAppt.status === st
                      ? "bg-brand-dark text-white border-brand-dark"
                      : "border-black/15 hover:bg-brand-light"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-black/10">
              <a
                href={buildWhatsAppUrl(buildConfirmMsg(selectedAppt))}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-[6px] bg-brand-whatsapp text-brand-dark font-bold text-xs inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Confirmar por WhatsApp</span>
              </a>

              {selectedAppt.status !== "REALIZADO" && (
                <button
                  type="button"
                  onClick={() => handleConvertToJob(selectedAppt.id)}
                  className="w-full py-2.5 px-4 rounded-[6px] bg-brand-red text-white font-semibold text-xs inline-flex items-center justify-center gap-2"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Convertir en trabajo cobrado</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal crear turno */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[8px] max-w-lg w-full p-6 shadow-xl">
            <h2 className="font-display text-2xl font-bold uppercase mb-4">Nuevo turno</h2>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Cliente *</label>
                <select
                  required
                  value={form.clientId}
                  onChange={(e) => setForm({ ...form, clientId: e.target.value, vehicleId: "" })}
                  className="w-full px-3 py-2 rounded-[6px] border border-black/15 bg-white"
                >
                  <option value="">Seleccionar cliente...</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              {selectedClientObj && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Vehículo</label>
                  <select
                    value={form.vehicleId}
                    onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-black/15 bg-white"
                  >
                    <option value="">Sin especificar</option>
                    {selectedClientObj.vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.plate} - {v.brand} {v.model}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Fecha y hora *</label>
                  <input
                    type="datetime-local"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-black/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Duración (min)</label>
                  <input
                    type="number"
                    value={form.durationMin}
                    onChange={(e) => setForm({ ...form, durationMin: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-[6px] border border-black/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Servicios</label>
                <div className="flex flex-wrap gap-2">
                  {services.map((s) => {
                    const active = form.serviceIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            serviceIds: active
                              ? f.serviceIds.filter((id) => id !== s.id)
                              : [...f.serviceIds, s.id],
                          }))
                        }
                        className={`px-2.5 py-1.5 rounded-[6px] text-xs font-semibold border ${
                          active
                            ? "bg-brand-red text-white border-brand-red"
                            : "bg-white border-black/15"
                        }`}
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-[6px] border border-black/15"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[6px] bg-brand-red text-white font-semibold"
                >
                  Guardar turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
