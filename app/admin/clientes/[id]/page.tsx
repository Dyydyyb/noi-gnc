"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Car, Plus, MessageCircle, Calendar, Wrench } from "lucide-react";
import { formatARS, formatDateAR, getExpirationStatus } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/config";

interface Vehicle {
  id: string;
  plate: string;
  brand: string;
  model: string;
  year: number | null;
  regulatorBrand: string | null;
  regulatorModel: string | null;
  cylinderCount: number | null;
  cylinderCapacity: string | null;
  cylinderSerials: string | null;
  valveType: string | null;
  electronicsType: string | null;
  notes: string | null;
  jobs: Array<{
    id: string;
    date: string;
    totalPrice: number;
    status: string;
    items: Array<{ id: string; price: number; expiresAt: string | null; service: { name: string } }>;
  }>;
}

interface ClientDetail {
  id: string;
  name: string;
  dni: string | null;
  phone: string;
  email: string | null;
  notes: string | null;
  tags: string;
  vehicles: Vehicle[];
  jobs: Array<{ id: string; totalPrice: number; date: string }>;
}

export default function ClienteDetailPage({ params }: { params: { id: string } }) {
  const [client, setClient] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [vForm, setVForm] = useState({
    plate: "",
    brand: "",
    model: "",
    year: "",
    regulatorBrand: "",
    regulatorModel: "",
    cylinderCount: "1",
    cylinderCapacity: "",
    cylinderSerials: "",
    valveType: "",
    electronicsType: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/clients/${params.id}`);
    if (res.ok) setClient(await res.json());
    setLoading(false);
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId: params.id, ...vForm }),
    });
    if (res.ok) {
      setShowVehicleModal(false);
      load();
    }
  };

  if (loading) return <div className="p-6 text-sm text-brand-text">Cargando ficha...</div>;
  if (!client) return <div className="p-6 text-sm text-brand-red">Cliente no encontrado.</div>;

  const totalSpent = client.jobs.reduce((s, j) => s + j.totalPrice, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/clientes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:text-brand-dark mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a clientes</span>
          </Link>
          <h1 className="font-display text-3xl font-extrabold uppercase">{client.name}</h1>
          <p className="text-sm text-brand-text">
            Tel: {client.phone} {client.dni ? `· DNI: ${client.dni}` : ""}{" "}
            {client.email ? `· ${client.email}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={buildWhatsAppUrl(`Hola ${client.name}! Te escribimos de Noi GNC.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] px-3.5 py-2 rounded-[6px] bg-brand-whatsapp text-brand-dark font-bold text-xs inline-flex items-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
          <Link
            href="/admin/turnos"
            className="min-h-[40px] px-3.5 py-2 rounded-[6px] bg-brand-dark text-white font-semibold text-xs inline-flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4" />
            <span>Nuevo turno</span>
          </Link>
          <Link
            href="/admin/trabajos"
            className="min-h-[40px] px-3.5 py-2 rounded-[6px] bg-brand-red text-white font-semibold text-xs inline-flex items-center gap-1.5"
          >
            <Wrench className="w-4 h-4" />
            <span>Nuevo trabajo</span>
          </Link>
        </div>
      </div>

      {/* KPIs de ficha */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-[8px] border border-black/10 p-4">
          <span className="text-xs text-brand-text block">Total gastado</span>
          <span className="font-display text-2xl font-bold">{formatARS(totalSpent)}</span>
        </div>
        <div className="bg-white rounded-[8px] border border-black/10 p-4">
          <span className="text-xs text-brand-text block">Visitas / Trabajos</span>
          <span className="font-display text-2xl font-bold">{client.jobs.length}</span>
        </div>
        <div className="bg-white rounded-[8px] border border-black/10 p-4">
          <span className="text-xs text-brand-text block">Última visita</span>
          <span className="font-display text-2xl font-bold">
            {client.jobs[0] ? formatDateAR(client.jobs[0].date) : "—"}
          </span>
        </div>
        <div className="bg-white rounded-[8px] border border-black/10 p-4">
          <span className="text-xs text-brand-text block">Vehículos</span>
          <span className="font-display text-2xl font-bold">{client.vehicles.length}</span>
        </div>
      </div>

      {/* Vehículos + equipo GNC + historial */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold uppercase">Vehículos y equipos GNC</h2>
        <button
          type="button"
          onClick={() => setShowVehicleModal(true)}
          className="px-3.5 py-2 rounded-[6px] bg-brand-dark text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar vehículo</span>
        </button>
      </div>

      <div className="space-y-4">
        {client.vehicles.map((v) => (
          <div key={v.id} className="bg-white rounded-[8px] border border-black/10 p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-black/8">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-[6px] bg-brand-red/10 text-brand-red flex items-center justify-center">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold uppercase">
                    {v.plate} — {v.brand} {v.model} {v.year || ""}
                  </h3>
                  <p className="text-xs text-brand-text">
                    Regulador: {v.regulatorBrand || "—"} {v.regulatorModel || ""} · Cilindros:{" "}
                    {v.cylinderCount || "—"} ({v.cylinderCapacity || "—"}) · Serie:{" "}
                    {v.cylinderSerials || "—"}
                  </p>
                  <p className="text-xs text-brand-text">
                    Válvula: {v.valveType || "—"} · Electrónica: {v.electronicsType || "—"}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-text mb-2">
                Historial de servicios y vencimientos
              </h4>
              {v.jobs.length === 0 ? (
                <p className="text-xs text-brand-text">Sin trabajos registrados para este vehículo.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-brand-light font-semibold">
                      <tr>
                        <th className="py-2 px-3">Fecha</th>
                        <th className="py-2 px-3">Servicio</th>
                        <th className="py-2 px-3">Precio</th>
                        <th className="py-2 px-3">Vencimiento</th>
                        <th className="py-2 px-3">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/8">
                      {v.jobs.flatMap((j) =>
                        j.items.map((item) => {
                          const st = getExpirationStatus(item.expiresAt);
                          return (
                            <tr key={item.id}>
                              <td className="py-2 px-3">{formatDateAR(j.date)}</td>
                              <td className="py-2 px-3 font-medium">{item.service.name}</td>
                              <td className="py-2 px-3 tabular-nums">{formatARS(item.price)}</td>
                              <td className="py-2 px-3">
                                {item.expiresAt ? formatDateAR(item.expiresAt) : "No vence"}
                              </td>
                              <td className="py-2 px-3">
                                <span
                                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                    st.variant === "vencido"
                                      ? "bg-brand-red text-white"
                                      : st.variant === "por_vencer"
                                      ? "bg-amber-600 text-white"
                                      : st.variant === "vigente"
                                      ? "bg-brand-green text-white"
                                      : "bg-black/10 text-brand-text"
                                  }`}
                                >
                                  {st.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showVehicleModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[8px] max-w-lg w-full p-6 shadow-xl">
            <h3 className="font-display text-2xl font-bold uppercase mb-4">Agregar vehículo</h3>
            <form onSubmit={handleAddVehicle} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Dominio *"
                  value={vForm.plate}
                  onChange={(e) => setVForm({ ...vForm, plate: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15 uppercase"
                />
                <input
                  required
                  placeholder="Marca *"
                  value={vForm.brand}
                  onChange={(e) => setVForm({ ...vForm, brand: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  required
                  placeholder="Modelo *"
                  value={vForm.model}
                  onChange={(e) => setVForm({ ...vForm, model: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  placeholder="Año"
                  value={vForm.year}
                  onChange={(e) => setVForm({ ...vForm, year: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  placeholder="Marca regulador"
                  value={vForm.regulatorBrand}
                  onChange={(e) => setVForm({ ...vForm, regulatorBrand: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  placeholder="Modelo regulador"
                  value={vForm.regulatorModel}
                  onChange={(e) => setVForm({ ...vForm, regulatorModel: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  placeholder="Capacidad cilindros (ej: 50L)"
                  value={vForm.cylinderCapacity}
                  onChange={(e) => setVForm({ ...vForm, cylinderCapacity: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  placeholder="N° serie cilindro(s)"
                  value={vForm.cylinderSerials}
                  onChange={(e) => setVForm({ ...vForm, cylinderSerials: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  placeholder="Tipo de válvula"
                  value={vForm.valveType}
                  onChange={(e) => setVForm({ ...vForm, valveType: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  placeholder="Electrónica / inyección"
                  value={vForm.electronicsType}
                  onChange={(e) => setVForm({ ...vForm, electronicsType: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowVehicleModal(false)}
                  className="px-4 py-2 rounded-[6px] border border-black/15"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[6px] bg-brand-red text-white font-semibold"
                >
                  Guardar vehículo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
