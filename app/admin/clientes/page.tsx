"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, UserPlus, Car, MessageCircle, Eye, Trash2 } from "lucide-react";
import { formatARS, formatDateAR, getExpirationStatus } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/config";

interface ClientRow {
  id: string;
  name: string;
  dni: string | null;
  phone: string;
  email: string | null;
  tags: string;
  vehicles: Array<{ id: string; plate: string; brand: string; model: string; year: number | null }>;
  jobs: Array<{
    id: string;
    date: string;
    totalPrice: number;
    items: Array<{ expiresAt: string | null; service: { name: string } }>;
  }>;
}

export default function ClientesPage() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("todos");

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    dni: "",
    email: "",
    tags: "",
    plate: "",
    brand: "",
    model: "",
    year: "",
  });

  const loadClients = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/clients?q=${encodeURIComponent(q)}&page=${page}&limit=20`);
    if (res.ok) {
      const json = await res.json();
      setClients(json.clients);
      setTotal(json.total);
    }
    setLoading(false);
  }, [q, page]);

  useEffect(() => {
    const t = setTimeout(loadClients, 200);
    return () => clearTimeout(t);
  }, [loadClients]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        phone: form.phone,
        dni: form.dni,
        email: form.email,
        tags: form.tags,
        vehicle: form.plate
          ? { plate: form.plate, brand: form.brand, model: form.model, year: form.year }
          : undefined,
      }),
    });
    if (res.ok) {
      setShowModal(false);
      setForm({ name: "", phone: "", dni: "", email: "", tags: "", plate: "", brand: "", model: "", year: "" });
      loadClients();
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar al cliente ${name} y todo su historial?`)) return;
    await fetch(`/api/admin/clients/${id}`, { method: "DELETE" });
    loadClients();
  };

  const filteredClients = clients.filter((c) => {
    if (statusFilter === "todos") return true;
    const latestExp = c.jobs.flatMap((j) => j.items).find((i) => i.expiresAt)?.expiresAt;
    const st = getExpirationStatus(latestExp);
    return st.variant === statusFilter;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">Clientes</h1>
          <p className="text-sm text-brand-text">{total} clientes registrados en el sistema.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="min-h-[44px] px-4 py-2.5 rounded-[6px] bg-brand-red hover:bg-brand-red-hover text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo cliente</span>
        </button>
      </div>

      {/* Búsqueda y filtros */}
      <div className="bg-white rounded-[8px] border border-black/10 p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-brand-text absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar por nombre, teléfono o dominio..."
            className="w-full min-h-[40px] pl-9 pr-3 rounded-[6px] border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
          />
        </div>
        <select
          aria-label="Filtrar por estado de vencimiento"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[40px] px-3 rounded-[6px] border border-black/15 text-sm bg-white"
        >
          <option value="todos">Todos los estados</option>
          <option value="vigente">Vigente</option>
          <option value="por_vencer">Por vencer (≤30d)</option>
          <option value="vencido">Vencido</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-[8px] border border-black/10 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-brand-light text-xs uppercase font-semibold text-brand-dark">
              <tr>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Vehículos</th>
                <th className="py-3 px-4">Última visita</th>
                <th className="py-3 px-4">Total gastado</th>
                <th className="py-3 px-4">Vencimiento</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/8">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-brand-text">
                    Cargando clientes...
                  </td>
                </tr>
              ) : filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-brand-text">
                    No se encontraron clientes.
                  </td>
                </tr>
              ) : (
                filteredClients.map((c) => {
                  const totalSpent = c.jobs.reduce((s, j) => s + j.totalPrice, 0);
                  const lastVisit = c.jobs[0]?.date;
                  const nextExp = c.jobs
                    .flatMap((j) => j.items)
                    .map((i) => i.expiresAt)
                    .filter(Boolean)
                    .sort()[0];
                  const expStatus = getExpirationStatus(nextExp);

                  return (
                    <tr key={c.id} className="hover:bg-brand-light/40">
                      <td className="py-3 px-4">
                        <Link href={`/admin/clientes/${c.id}`} className="font-semibold text-brand-dark hover:text-brand-red">
                          {c.name}
                        </Link>
                        <div className="text-xs text-brand-text">{c.phone}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {c.vehicles.map((v) => (
                            <span
                              key={v.id}
                              className="inline-flex items-center gap-1 text-xs bg-brand-light px-2 py-0.5 rounded border border-black/10 font-medium"
                            >
                              <Car className="w-3 h-3 text-brand-red" />
                              {v.plate} ({v.brand} {v.model})
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-brand-text">
                        {lastVisit ? formatDateAR(lastVisit) : "—"} ({c.jobs.length} visitas)
                      </td>
                      <td className="py-3 px-4 font-semibold tabular-nums">{formatARS(totalSpent)}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-semibold ${
                            expStatus.variant === "vencido"
                              ? "bg-brand-red text-white"
                              : expStatus.variant === "por_vencer"
                              ? "bg-amber-600 text-white"
                              : expStatus.variant === "vigente"
                              ? "bg-brand-green text-white"
                              : "bg-black/10 text-brand-text"
                          }`}
                        >
                          {expStatus.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <a
                            href={buildWhatsAppUrl(`Hola ${c.name}! Te escribimos de Noi GNC.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="WhatsApp"
                            className="p-2 rounded hover:bg-brand-light text-brand-green"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <Link
                            href={`/admin/clientes/${c.id}`}
                            title="Ver ficha completa"
                            className="p-2 rounded hover:bg-brand-light text-brand-dark"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id, c.name)}
                            title="Eliminar"
                            className="p-2 rounded hover:bg-brand-red/10 text-brand-red"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {total > 20 && (
          <div className="p-3 border-t border-black/8 flex items-center justify-between text-xs">
            <span>
              Página {page} de {Math.ceil(total / 20)}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded border border-black/15 disabled:opacity-40"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={page * 20 >= total}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded border border-black/15 disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal nuevo cliente */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[8px] max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <UserPlus className="w-5 h-5 text-brand-red" />
              <h2 className="font-display text-2xl font-bold uppercase">Nuevo cliente</h2>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Nombre y apellido *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  required
                  placeholder="Teléfono / WhatsApp *"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  placeholder="DNI (opcional)"
                  value={form.dni}
                  onChange={(e) => setForm({ ...form, dni: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  placeholder="Etiquetas (ej: Frecuente)"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
              </div>

              <div className="pt-2 border-t border-black/10">
                <span className="text-xs font-semibold uppercase text-brand-text block mb-2">
                  Vehículo inicial (opcional)
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    placeholder="Dominio (ej: AB 123 CD)"
                    value={form.plate}
                    onChange={(e) => setForm({ ...form, plate: e.target.value })}
                    className="px-3 py-2 rounded-[6px] border border-black/15 uppercase"
                  />
                  <input
                    placeholder="Marca"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="px-3 py-2 rounded-[6px] border border-black/15"
                  />
                  <input
                    placeholder="Modelo"
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    className="px-3 py-2 rounded-[6px] border border-black/15"
                  />
                  <input
                    placeholder="Año"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="px-3 py-2 rounded-[6px] border border-black/15"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-[6px] border border-black/15"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[6px] bg-brand-red text-white font-semibold"
                >
                  Guardar cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
