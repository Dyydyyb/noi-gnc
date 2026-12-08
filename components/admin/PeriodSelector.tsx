"use client";

import { Calendar } from "lucide-react";

export type PeriodPreset = "today" | "week" | "month" | "year" | "date" | "range";

export interface PeriodValue {
  preset: PeriodPreset;
  date?: string; // YYYY-MM-DD
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
}

const PRESETS: { id: PeriodPreset; label: string }[] = [
  { id: "today", label: "Hoy" },
  { id: "week", label: "Semana" },
  { id: "month", label: "Mes" },
  { id: "year", label: "Año" },
  { id: "date", label: "Fecha puntual" },
  { id: "range", label: "Rango" },
];

export function PeriodSelector({
  value,
  onChange,
}: {
  value: PeriodValue;
  onChange: (next: PeriodValue) => void;
}) {
  return (
    <div className="bg-white rounded-[8px] border border-black/10 p-3 flex flex-wrap items-center gap-2 shadow-sm">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-text mr-1">
        <Calendar className="w-4 h-4 text-brand-red" />
        <span>Período:</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() =>
              onChange({
                preset: p.id,
                date: value.date || new Date().toISOString().slice(0, 10),
                from: value.from || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10),
                to: value.to || new Date().toISOString().slice(0, 10),
              })
            }
            className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-colors min-h-[34px] ${
              value.preset === p.id
                ? "bg-brand-dark text-white"
                : "bg-brand-light text-brand-dark hover:bg-black/10"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {value.preset === "date" && (
        <input
          type="date"
          aria-label="Fecha puntual"
          value={value.date || ""}
          onChange={(e) => onChange({ ...value, date: e.target.value })}
          className="px-2.5 py-1.5 rounded-[6px] border border-black/15 text-xs bg-white min-h-[34px]"
        />
      )}

      {value.preset === "range" && (
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            aria-label="Desde"
            value={value.from || ""}
            onChange={(e) => onChange({ ...value, from: e.target.value })}
            className="px-2.5 py-1.5 rounded-[6px] border border-black/15 text-xs bg-white min-h-[34px]"
          />
          <span className="text-xs text-brand-text">a</span>
          <input
            type="date"
            aria-label="Hasta"
            value={value.to || ""}
            onChange={(e) => onChange({ ...value, to: e.target.value })}
            className="px-2.5 py-1.5 rounded-[6px] border border-black/15 text-xs bg-white min-h-[34px]"
          />
        </div>
      )}
    </div>
  );
}
