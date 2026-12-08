"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  Calendar,
  Wrench,
  ListChecks,
  DollarSign,
  MessageSquareText,
  FileBarChart2,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, exact: true },
  { href: "/admin/clientes", label: "Clientes", Icon: Users },
  { href: "/admin/vencimientos", label: "Vencimientos", Icon: AlertTriangle },
  { href: "/admin/turnos", label: "Turnos", Icon: Calendar },
  { href: "/admin/trabajos", label: "Trabajos", Icon: Wrench },
  { href: "/admin/servicios", label: "Servicios", Icon: ListChecks },
  { href: "/admin/finanzas", label: "Finanzas", Icon: DollarSign },
  { href: "/admin/consultas", label: "Consultas Web", Icon: MessageSquareText },
  { href: "/admin/reportes", label: "Reportes", Icon: FileBarChart2 },
  { href: "/admin/configuracion", label: "Configuración", Icon: Settings },
];

export function AdminShell({
  children,
  userName,
  userRole,
}: {
  children: React.ReactNode;
  userName?: string | null;
  userRole?: string | null;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Login page renders without shell
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex flex-col h-full bg-brand-dark text-white">
      <div className="p-4 flex items-center justify-between border-b border-white/10">
        <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-9 h-9 rounded-[6px] overflow-hidden bg-brand-red border border-white/15 shrink-0">
            <Image src="/logo.png" alt="Noi GNC" fill className="object-cover" sizes="36px" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="truncate">
              <span className="font-display text-lg font-extrabold uppercase tracking-wide block leading-none">
                Noi GNC
              </span>
              <span className="text-[10px] text-white/60 uppercase tracking-widest">
                CRM + ERP
              </span>
            </div>
          )}
        </Link>

        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="w-8 h-8 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white"
            aria-label={collapsed ? "Expandir menú" : "Colapsar menú"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}

        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="w-9 h-9 rounded-[6px] hover:bg-white/10 flex items-center justify-center"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1" aria-label="Menú de administración">
        {navItems.map(({ href, label, Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => isMobile && setMobileOpen(false)}
              title={collapsed && !isMobile ? label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-sm font-medium transition-colors min-h-[42px] ${
                active
                  ? "bg-brand-red text-white"
                  : "text-white/75 hover:text-white hover:bg-white/8"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
              {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs text-white/70 hover:text-white hover:bg-white/8"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Ver web pública</span>}
        </Link>

        {(!collapsed || isMobile) && (
          <div className="px-3 py-1.5 text-xs text-white/60 truncate">
            <span className="text-white font-medium block truncate">{userName || "Admin"}</span>
            <span>{userRole || "ADMIN"}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs font-medium text-white/75 hover:text-white hover:bg-brand-red/80 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Cerrar sesión</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-light text-brand-dark">
      {/* Desktop fixed sidebar */}
      <aside
        className={`hidden lg:block fixed top-0 left-0 h-screen z-30 transition-all duration-200 no-print ${
          collapsed ? "w-[68px]" : "w-[240px]"
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[82vw] h-full z-10">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div
        className={`min-w-0 flex flex-col min-h-screen transition-all duration-200 ${
          collapsed ? "lg:pl-[68px]" : "lg:pl-[240px]"
        }`}
      >
        <header className="lg:hidden sticky top-0 z-30 bg-brand-dark text-white px-4 py-3 flex items-center justify-between border-b border-white/10 no-print">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="w-10 h-10 rounded-[6px] bg-white/10 flex items-center justify-center"
            aria-label="Abrir menú"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display text-lg font-bold uppercase tracking-wide">
            Noi GNC · Admin
          </span>
          <div className="w-10" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
