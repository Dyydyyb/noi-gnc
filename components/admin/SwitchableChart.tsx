"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  BarChart2,
  AlignLeft,
  TrendingUp,
  Activity,
  PieChart as PieIcon,
  CircleDot,
  Hexagon,
  Percent,
  Table as TableIcon,
} from "lucide-react";

export type ChartType =
  | "bar"
  | "horizontalBar"
  | "line"
  | "area"
  | "pie"
  | "donut"
  | "radar"
  | "percent"
  | "table";

export interface ChartSeries {
  key: string;
  label: string;
  color?: string;
}

const MATTE_PALETTE = [
  "#B91C26",
  "#141414",
  "#1F7A3E",
  "#4A4A4A",
  "#98141C",
  "#2A2A2A",
  "#6B7280",
  "#B45309",
];

const TYPE_META: {
  id: ChartType;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "bar", label: "Barras", Icon: BarChart2 },
  { id: "horizontalBar", label: "Barras H.", Icon: AlignLeft },
  { id: "line", label: "Línea", Icon: TrendingUp },
  { id: "area", label: "Área", Icon: Activity },
  { id: "pie", label: "Circular", Icon: PieIcon },
  { id: "donut", label: "Dona", Icon: CircleDot },
  { id: "radar", label: "Contorno", Icon: Hexagon },
  { id: "percent", label: "Porcentaje", Icon: Percent },
  { id: "table", label: "Tabla", Icon: TableIcon },
];

export function SwitchableChart({
  chartId,
  title,
  subtitle,
  data,
  series,
  allowedTypes = ["bar", "horizontalBar", "line", "area", "pie", "donut", "radar", "percent", "table"],
  defaultType = "bar",
  savedType,
  onTypeChange,
  valueFormatter = (v: number) => String(v),
  headerRight,
}: {
  chartId: string;
  title: string;
  subtitle?: string;
  data: Record<string, string | number>[];
  series: ChartSeries[];
  allowedTypes?: ChartType[];
  defaultType?: ChartType;
  savedType?: ChartType;
  onTypeChange?: (chartId: string, type: ChartType) => void;
  valueFormatter?: (val: number) => string;
  headerRight?: React.ReactNode;
}) {
  const [localType, setLocalType] = useState<ChartType>(savedType || defaultType);
  const currentType = savedType || localType;

  const handleSelect = (t: ChartType) => {
    setLocalType(t);
    onTypeChange?.(chartId, t);
  };

  const primarySeries = series[0];
  const pieData = data.map((row, idx) => ({
    name: String(row.name ?? ""),
    value: Number(row[primarySeries.key] ?? 0),
    color: MATTE_PALETTE[idx % MATTE_PALETTE.length],
  }));
  const totalSum = pieData.reduce((acc, d) => acc + Math.max(0, d.value), 0);

  return (
    <div className="bg-white rounded-[8px] border border-black/10 p-4 sm:p-5 shadow-sm flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display text-lg font-bold uppercase tracking-wide text-brand-dark">
            {title}
          </h3>
          {subtitle && <p className="text-xs text-brand-text">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {headerRight}
          <div className="flex items-center bg-brand-light p-1 rounded-[6px] border border-black/5 flex-wrap">
            {TYPE_META.filter((t) => allowedTypes.includes(t.id)).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={`${title} - Vista ${label}`}
                onClick={() => handleSelect(id)}
                className={`p-1.5 rounded-[4px] transition-colors ${
                  currentType === id
                    ? "bg-brand-dark text-white"
                    : "text-brand-text hover:text-brand-dark"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="h-[250px] flex items-center justify-center text-sm text-brand-text bg-brand-light/50 rounded-[6px]">
          Sin datos para el período seleccionado.
        </div>
      ) : currentType === "table" ? (
        <div className="overflow-x-auto max-h-[260px]">
          <table className="w-full text-xs text-left">
            <thead className="bg-brand-light text-brand-dark uppercase font-semibold sticky top-0">
              <tr>
                <th className="py-2 px-3">Concepto</th>
                {series.map((s) => (
                  <th key={s.key} className="py-2 px-3 text-right">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/8">
              {data.map((row, idx) => (
                <tr key={idx} className="hover:bg-brand-light/50">
                  <td className="py-2 px-3 font-medium text-brand-dark">{String(row.name)}</td>
                  {series.map((s) => (
                    <td key={s.key} className="py-2 px-3 text-right tabular-nums">
                      {valueFormatter(Number(row[s.key] ?? 0))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : currentType === "percent" ? (
        <div className="space-y-3 py-2 max-h-[260px] overflow-y-auto">
          {pieData.map((d, idx) => {
            const pct = totalSum > 0 ? Math.round((Math.max(0, d.value) / totalSum) * 100) : 0;
            return (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="truncate text-brand-dark">{d.name}</span>
                  <span className="tabular-nums text-brand-text">
                    {valueFormatter(d.value)} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full bg-brand-light rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: d.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {currentType === "bar" ? (
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#4A4A4A" }} />
                <YAxis tick={{ fontSize: 11, fill: "#4A4A4A" }} />
                <Tooltip formatter={(v) => valueFormatter(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {series.map((s, i) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    name={s.label}
                    fill={s.color || MATTE_PALETTE[i % MATTE_PALETTE.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            ) : currentType === "horizontalBar" ? (
              <BarChart data={data} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#4A4A4A" }} />
                <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11, fill: "#4A4A4A" }} />
                <Tooltip formatter={(v) => valueFormatter(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {series.map((s, i) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    name={s.label}
                    fill={s.color || MATTE_PALETTE[i % MATTE_PALETTE.length]}
                    radius={[0, 4, 4, 0]}
                  />
                ))}
              </BarChart>
            ) : currentType === "line" ? (
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E3" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#4A4A4A" }} />
                <YAxis tick={{ fontSize: 11, fill: "#4A4A4A" }} />
                <Tooltip formatter={(v) => valueFormatter(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {series.map((s, i) => (
                  <Line
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.label}
                    stroke={s.color || MATTE_PALETTE[i % MATTE_PALETTE.length]}
                    strokeWidth={2.2}
                    dot={{ r: 3 }}
                  />
                ))}
              </LineChart>
            ) : currentType === "area" ? (
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E3" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#4A4A4A" }} />
                <YAxis tick={{ fontSize: 11, fill: "#4A4A4A" }} />
                <Tooltip formatter={(v) => valueFormatter(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {series.map((s, i) => {
                  const col = s.color || MATTE_PALETTE[i % MATTE_PALETTE.length];
                  return (
                    <Area
                      key={s.key}
                      type="monotone"
                      dataKey={s.key}
                      name={s.label}
                      stroke={col}
                      fill={col}
                      fillOpacity={0.14}
                      strokeWidth={2}
                    />
                  );
                })}
              </AreaChart>
            ) : currentType === "radar" ? (
              <RadarChart data={data}>
                <PolarGrid stroke="#E5E5E3" />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 10, fill: "#4A4A4A" }} />
                <PolarRadiusAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => valueFormatter(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {series.map((s, i) => {
                  const col = s.color || MATTE_PALETTE[i % MATTE_PALETTE.length];
                  return (
                    <Radar
                      key={s.key}
                      name={s.label}
                      dataKey={s.key}
                      stroke={col}
                      fill={col}
                      fillOpacity={0.05}
                      strokeWidth={2}
                    />
                  );
                })}
              </RadarChart>
            ) : (
              <PieChart>
                <Tooltip formatter={(v) => valueFormatter(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={currentType === "donut" ? 50 : 0}
                  outerRadius={86}
                  paddingAngle={2}
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
