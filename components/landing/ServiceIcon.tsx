"use client";

import {
  BadgeCheck,
  Gauge,
  Wrench,
  Cpu,
  Settings2,
  ShieldCheck,
  Layers,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  BadgeCheck,
  Gauge,
  Wrench,
  Cpu,
  Settings2,
  ShieldCheck,
  Layers,
  HelpCircle,
};

export function ServiceIcon({
  name,
  className = "w-6 h-6",
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = (name && iconMap[name]) || Wrench;
  return <Icon className={className} strokeWidth={1.6} aria-hidden="true" />;
}
