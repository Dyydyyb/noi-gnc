import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatARS(amount: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateAR(date: Date | string, pattern = "dd/MM/yyyy"): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, pattern, { locale: es });
}

export function getExpirationStatus(expiresAt: Date | string | null | undefined): {
  label: string;
  variant: "vigente" | "por_vencer" | "vencido" | "sin_vencimiento";
  daysLeft: number | null;
} {
  if (!expiresAt) {
    return { label: "Sin vencimiento", variant: "sin_vencimiento", daysLeft: null };
  }
  const target = typeof expiresAt === "string" ? new Date(expiresAt) : expiresAt;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) {
    return { label: "Vencido", variant: "vencido", daysLeft };
  }
  if (daysLeft <= 30) {
    return { label: "Por vencer", variant: "por_vencer", daysLeft };
  }
  return { label: "Vigente", variant: "vigente", daysLeft };
}
