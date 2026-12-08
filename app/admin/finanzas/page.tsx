"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PeriodSelector, PeriodValue } from "@/components/admin/PeriodSelector";
import { SwitchableChart } from "@/components/admin/SwitchableChart";
import { formatARS, formatDateAR } from "@/lib/utils";

interface TxRow {
  id: string;
  type: "INGRESO" | "EGRESO";
  category: string;
  amount: number;
  date: string;
  paymentMethod: string;
  provider: string | null;
  description: string;
}

export default function FinanzasPage() {
  const [period, setPeriod] = useState<PeriodValue>({ preset: "month" });
  const [transactions, setTransactions] = useState<TxRow[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [catFilter, setCatFilter] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    type: "EGRESO",
    category: "Insumos y repuestos",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    paymentMethod: "EFECTIVO",
    provider: "",
    description: "",
  });

  const load = useCallback(async () => {
    const sp = new URLSearchParams({ preset: period.preset });
    if (period.date) sp.set("date", period.date);
    if (period.from) sp.set("from", period.from);
    if (period.to) sp.set("to", period.to);
    if (catFilter) sp.set("category", catFilter);

    const res = await fetch(`/api/admin/transactions?${sp.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setTransactions(json.transactions);
      setCategories(json.categories);
    }
  }, [period, catFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowModal(false);
      setForm({
        type: "EGRESO",
        category: "Insumos y repuestos",
        amount: "",
        date: new Date().toISOString().slice(0, 10),
        paymentMethod: "EFECTIVO",
        provider: "",
        description: "",
      });
      load();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este movimiento?")) return;
    await fetch(`/api/admin/transactions/${id}`, { method: "DELETE" });
    load();
  };

  const totalIngresos = transactions
    .filter((t) => t.type === "INGRESO")
    .reduce((s, t) => s + t.amount, 0);
  const totalEgresos = transactions
    .filter((t) => t.type === "EGRESO")
    .reduce((s, t) => s + t.amount, 0);
  const balance = totalIngresos - totalEgresos;
  const margin = totalIngresos > 0 ? Math.round((balance / totalIngresos) * 100) : 0;

  const byMethod = ["EFECTIVO", "TRANSFERENCIA", "TARJETA", "MERCADOPAGO"].map((m) => ({
    name: m,
    total: transactions
      .filter((t) => t.type === "INGRESO" && t.paymentMethod === m)
      .reduce((s, t) => s + t.amount, 0),
  }));

  const expByCatMap = new Map<string, number>();
  for (const t of transactions.filter((x) => x.type === "EGRESO")) {
    expByCatMap.set(t.category, (expByCatMap.get(t.category) || 0) + t.amount);
  }
  const expByCat = Array.from(expByCatMap.entries()).map(([name, total]) => ({ name, total }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">Finanzas</h1>
          <p className="text-sm text-brand-text">
            Ingresos automáticos desde trabajos, ingresos manuales y control de egresos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PeriodSelector value={period} onChange={setPeriod} />
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="min-h-[44px] px-4 py-2 rounded-[6px] bg-brand-red hover:bg-brand-red-hover text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar movimiento</span>
          </button>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-[8px] border border-black/10 p-4">
          <span className="text-xs uppercase font-semibold text-brand-text block">Ingresos</span>
          <span className="font-display text-2xl sm:text-3xl font-extrabold text-brand-green tabular-nums">
            {formatARS(totalIngresos)}
          </span>
        </div>
        <div className="bg-white rounded-[8px] border border-black/10 p-4">
          <span className="text-xs uppercase font-semibold text-brand-text block">Egresos</span>
          <span className="font-display text-2xl sm:text-3xl font-extrabold text-brand-red tabular-nums">
            {formatARS(totalEgresos)}
          </span>
        </div>
        <div className="bg-white rounded-[8px] border border-black/10 p-4">
          <span className="text-xs uppercase font-semibold text-brand-text block">Balance neto</span>
          <span
            className={`font-display text-2xl sm:text-3xl font-extrabold tabular-nums ${
              balance >= 0 ? "text-brand-green" : "text-brand-red"
            }`}
          >
            {formatARS(balance)}
          </span>
        </div>
        <div className="bg-white rounded-[8px] border border-black/10 p-4">
          <span className="text-xs uppercase font-semibold text-brand-text block">Margen</span>
          <span className="font-display text-2xl sm:text-3xl font-extrabold text-brand-dark tabular-nums">
            {margin}%
          </span>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SwitchableChart
          chartId="fin-method"
          title="Caja por método de pago (Ingresos)"
          data={byMethod}
          series={[{ key: "total", label: "Ingresos", color: "#1F7A3E" }]}
          defaultType="bar"
          valueFormatter={formatARS}
        />
        <SwitchableChart
          chartId="fin-expenses"
          title="Egresos por categoría"
          data={expByCat}
          series={[{ key: "total", label: "Egresos", color: "#B91C26" }]}
          defaultType="donut"
          valueFormatter={formatARS}
        />
      </div>

      {/* Filtro y tabla */}
      <div className="bg-white rounded-[8px] border border-black/10 overflow-hidden shadow-sm">
        <div className="p-3 border-b border-black/8 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold uppercase">Movimientos</h2>
          <select
            aria-label="Filtrar por categoría"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-1.5 rounded-[6px] border border-black/15 text-xs bg-white"
          >
            <option value="">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-brand-light text-xs uppercase font-semibold">
              <tr>
                <th className="py-2.5 px-4">Fecha</th>
                <th className="py-2.5 px-4">Tipo</th>
                <th className="py-2.5 px-4">Categoría</th>
                <th className="py-2.5 px-4">Descripción</th>
                <th className="py-2.5 px-4">Método</th>
                <th className="py-2.5 px-4 text-right">Monto</th>
                <th className="py-2.5 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-black/8">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-brand-light/40">
                  <td className="py-2.5 px-4 text-xs">{formatDateAR(t.date)}</td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        t.type === "INGRESO"
                          ? "bg-brand-green/15 text-brand-green"
                          : "bg-brand-red/15 text-brand-red"
                      }`}
                    >
                      {t.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-xs font-medium">{t.category}</td>
                  <td className="py-2.5 px-4 text-xs">
                    {t.description}
                    {t.provider ? ` · Prov: ${t.provider}` : ""}
                  </td>
                  <td className="py-2.5 px-4 text-xs">{t.paymentMethod}</td>
                  <td
                    className={`py-2.5 px-4 text-right font-bold tabular-nums ${
                      t.type === "INGRESO" ? "text-brand-green" : "text-brand-red"
                    }`}
                  >
                    {t.type === "INGRESO" ? "+" : "-"}
                    {formatARS(t.amount)}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(t.id)}
                      className="p-1.5 text-brand-red hover:bg-brand-red/10 rounded"
                      aria-label="Eliminar movimiento"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[8px] max-w-md w-full p-6 shadow-xl">
            <h2 className="font-display text-2xl font-bold uppercase mb-4">Registrar movimiento</h2>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15 bg-white font-semibold"
                >
                  <option value="EGRESO">Egreso</option>
                  <option value="INGRESO">Ingreso manual</option>
                </select>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="px-3 py-2 rounded-[6px] border border-black/15"
                />
              </div>

              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-[6px] border border-black/15 bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="Ingreso vario">Ingreso vario</option>
              </select>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  placeholder="Monto ($) *"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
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
              </div>

              <input
                placeholder="Proveedor (opcional)"
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
                className="w-full px-3 py-2 rounded-[6px] border border-black/15"
              />
              <input
                required
                placeholder="Descripción *"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-[6px] border border-black/15"
              />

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
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
