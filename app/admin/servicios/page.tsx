"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Globe, Bell, ArrowUp, ArrowDown } from "lucide-react";
import { formatARS } from "@/lib/utils";

interface ServiceRow {
  id: string;
  name: string;
  description: string;
  category: string;
  basePrice: number | null;
  estimatedCost: number | null;
  durationMin: number;
  color: string;
  icon: string;
  validityMonths: number | null;
  isPublic: boolean;
  generatesReminder: boolean;
  isActive: boolean;
  sortOrder: number;
}

export default function ServiciosPage() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Taller",
    basePrice: "",
    estimatedCost: "",
    durationMin: "60",
    validityMonths: "",
    isPublic: true,
    generatesReminder: true,
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/services");
    if (res.ok) setServices(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowModal(false);
      setForm({
        name: "",
        description: "",
        category: "Taller",
        basePrice: "",
        estimatedCost: "",
        durationMin: "60",
        validityMonths: "",
        isPublic: true,
        generatesReminder: true,
      });
      load();
    }
  };

  const toggleField = async (s: ServiceRow, field: "isActive" | "isPublic" | "generatesReminder") => {
    await fetch(`/api/admin/services/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !s[field] }),
    });
    load();
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= services.length) return;
    const a = services[idx];
    const b = services[target];
    await Promise.all([
      fetch(`/api/admin/services/${a.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: b.sortOrder }),
      }),
      fetch(`/api/admin/services/${b.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: a.sortOrder }),
      }),
    ]);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
            Catálogo de Servicios
          </h1>
          <p className="text-sm text-brand-text">
            Los servicios marcados como públicos aparecen automáticamente en el carrusel y filtro de la web.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="min-h-[44px] px-4 py-2.5 rounded-[6px] bg-brand-red hover:bg-brand-red-hover text-white text-sm font-semibold inline-flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo servicio</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {services.map((s, idx) => (
          <div
            key={s.id}
            className={`bg-white rounded-[8px] border p-5 shadow-sm flex flex-col justify-between gap-4 ${
              s.isActive ? "border-black/10" : "border-black/10 opacity-60"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-red">
                    {s.category}
                  </span>
                  <h2 className="font-display text-xl font-bold uppercase">{s.name}</h2>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => moveOrder(idx, -1)}
                    className="p-1 rounded hover:bg-brand-light"
                    aria-label="Subir"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveOrder(idx, 1)}
                    className="p-1 rounded hover:bg-brand-light"
                    aria-label="Bajar"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-brand-text mb-3">{s.description}</p>
              <div className="grid grid-cols-2 gap-2 text-xs bg-brand-light p-2.5 rounded-[6px]">
                <div>
                  <span className="text-brand-text block">Precio base ref.</span>
                  <span className="font-semibold">{s.basePrice ? formatARS(s.basePrice) : "—"}</span>
                </div>
                <div>
                  <span className="text-brand-text block">Vigencia</span>
                  <span className="font-semibold">
                    {s.validityMonths ? `${s.validityMonths} meses` : "No vence"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-black/8 text-xs">
              <button
                type="button"
                onClick={() => toggleField(s, "isPublic")}
                className={`px-2.5 py-1 rounded font-semibold inline-flex items-center gap-1 ${
                  s.isPublic ? "bg-brand-green text-white" : "bg-brand-light text-brand-text"
                }`}
              >
                <Globe className="w-3 h-3" />
                <span>{s.isPublic ? "En la web" : "Oculto web"}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleField(s, "generatesReminder")}
                className={`px-2.5 py-1 rounded font-semibold inline-flex items-center gap-1 ${
                  s.generatesReminder ? "bg-brand-dark text-white" : "bg-brand-light text-brand-text"
                }`}
              >
                <Bell className="w-3 h-3" />
                <span>{s.generatesReminder ? "Recordatorio" : "Sin aviso"}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleField(s, "isActive")}
                className={`ml-auto px-2.5 py-1 rounded font-semibold ${
                  s.isActive ? "bg-brand-light text-brand-dark" : "bg-brand-red text-white"
                }`}
              >
                {s.isActive ? "Activo" : "Desactivado"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[8px] max-w-lg w-full p-6 shadow-xl">
            <h2 className="font-display text-2xl font-bold uppercase mb-4">Nuevo servicio</h2>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <input
                required
                placeholder="Nombre del servicio *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-[6px] border border-black/15"
              />
              <textarea
                required
                rows={2}
                placeholder="Descripción *"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-[6px] border border-black/15"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Categoría (ej: Reparación)"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  type="number"
                  placeholder="Vigencia en meses (vacío = no vence)"
                  value={form.validityMonths}
                  onChange={(e) => setForm({ ...form, validityMonths: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  type="number"
                  placeholder="Precio base interno ($)"
                  value={form.basePrice}
                  onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
                <input
                  type="number"
                  placeholder="Duración turno (min)"
                  value={form.durationMin}
                  onChange={(e) => setForm({ ...form, durationMin: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={form.isPublic}
                  onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
                />
                <span>Mostrar en la web pública (carrusel y consultas)</span>
              </label>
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
                  Guardar servicio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
