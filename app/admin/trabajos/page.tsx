"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { formatARS, formatDateAR } from "@/lib/utils";

interface JobRow {
  id: string;
  date: string;
  totalPrice: number;
  materialCost: number;
  paymentMethod: string;
  status: string;
  technician: string | null;
  client: { id: string; name: string };
  vehicle: { id: string; plate: string; brand: string; model: string };
  items: Array<{ id: string; expiresAt: string | null; service: { name: string } }>;
}

interface ClientOpt {
  id: string;
  name: string;
  vehicles: Array<{ id: string; plate: string; brand: string; model: string }>;
}

interface ServiceOpt {
  id: string;
  name: string;
  basePrice: number | null;
}

export default function TrabajosPage() {
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [clients, setClients] = useState<ClientOpt[]>([]);
  const [services, setServices] = useState<ServiceOpt[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({
    clientId: "",
    vehicleId: "",
    serviceIds: [] as string[],
    totalPrice: "",
    materialCost: "",
    paymentMethod: "EFECTIVO",
    status: "COBRADO",
    technician: "",
    notes: "",
  });

  const load = useCallback(async () => {
    const [jRes, cRes, sRes] = await Promise.all([
      fetch("/api/admin/jobs"),
      fetch("/api/admin/clients?limit=100"),
      fetch("/api/admin/services"),
    ]);
    if (jRes.ok) setJobs(await jRes.json());
    if (cRes.ok) {
      const cj = await cRes.json();
      setClients(cj.clients);
    }
    if (sRes.ok) setServices(await sRes.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowCreate(false);
      setForm({
        clientId: "",
        vehicleId: "",
        serviceIds: [],
        totalPrice: "",
        materialCost: "",
        paymentMethod: "EFECTIVO",
        status: "COBRADO",
        technician: "",
        notes: "",
      });
      load();
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`/api/admin/jobs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  const selectedClient = clients.find((c) => c.id === form.clientId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
            Trabajos Realizados
          </h1>
          <p className="text-sm text-brand-text">
            Al marcar como Cobrado genera el ingreso en Finanzas y calcula el vencimiento automáticamente.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="min-h-[44px] px-4 py-2.5 rounded-[6px] bg-brand-red hover:bg-brand-red-hover text-white text-sm font-semibold inline-flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo trabajo</span>
        </button>
      </div>

      <div className="bg-white rounded-[8px] border border-black/10 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-brand-light text-xs uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Cliente / Vehículo</th>
                <th className="py-3 px-4">Servicios</th>
                <th className="py-3 px-4">Vencimiento</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/8">
              {jobs.map((j) => (
                <tr key={j.id} className="hover:bg-brand-light/40">
                  <td className="py-3 px-4 text-xs">{formatDateAR(j.date)}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold">{j.client.name}</div>
                    <div className="text-xs text-brand-text">
                      {j.vehicle.plate} · {j.vehicle.brand} {j.vehicle.model}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {j.items.map((i) => i.service.name).join(" + ")}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {j.items.find((i) => i.expiresAt)?.expiresAt
                      ? formatDateAR(j.items.find((i) => i.expiresAt)!.expiresAt!)
                      : "—"}
                  </td>
                  <td className="py-3 px-4 font-bold tabular-nums">{formatARS(j.totalPrice)}</td>
                  <td className="py-3 px-4">
                    <select
                      aria-label="Estado del trabajo"
                      value={j.status}
                      onChange={(e) => handleStatusChange(j.id, e.target.value)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-[6px] border ${
                        j.status === "COBRADO"
                          ? "bg-brand-green text-white border-brand-green"
                          : j.status === "FINALIZADO"
                          ? "bg-brand-dark text-white border-brand-dark"
                          : "bg-brand-light text-brand-dark border-black/15"
                      }`}
                    >
                      <option value="PENDIENTE">Pendiente</option>
                      <option value="EN_PROCESO">En proceso</option>
                      <option value="FINALIZADO">Finalizado</option>
                      <option value="COBRADO">Cobrado</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[8px] max-w-lg w-full p-6 shadow-xl">
            <h2 className="font-display text-2xl font-bold uppercase mb-4">Registrar trabajo</h2>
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
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedClient && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Vehículo *</label>
                  <select
                    required
                    value={form.vehicleId}
                    onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-black/15 bg-white"
                  >
                    <option value="">Seleccionar vehículo...</option>
                    {selectedClient.vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.plate} - {v.brand} {v.model}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">Servicios *</label>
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
                          active ? "bg-brand-red text-white border-brand-red" : "bg-white border-black/15"
                        }`}
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Precio cobrado ($)"
                  value={form.totalPrice}
                  onChange={(e) => setForm({ ...form, totalPrice: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  type="number"
                  placeholder="Costo materiales ($)"
                  value={form.materialCost}
                  onChange={(e) => setForm({ ...form, materialCost: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <select
                  value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15 bg-white"
                >
                  <option value="EFECTIVO">Efectivo</option>
                  <option value="TRANSFERENCIA">Transferencia</option>
                  <option value="TARJETA">Tarjeta</option>
                  <option value="MERCADOPAGO">MercadoPago</option>
                </select>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15 bg-white"
                >
                  <option value="PENDIENTE">Pendiente</option>
                  <option value="EN_PROCESO">En proceso</option>
                  <option value="FINALIZADO">Finalizado</option>
                  <option value="COBRADO">Cobrado</option>
                </select>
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
                  Guardar trabajo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
