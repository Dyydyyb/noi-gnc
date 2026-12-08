"use client";

import { useCallback, useEffect, useState } from "react";
import { Save, KeyRound } from "lucide-react";

interface TemplateRow {
  id: string;
  key: string;
  name: string;
  content: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function ConfiguracionPage() {
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  const [hoursEnabled, setHoursEnabled] = useState(false);
  const [hoursNote, setHoursNote] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/settings");
    if (res.ok) {
      const json = await res.json();
      setTemplates(json.templates);
      setUsers(json.users);
      const hrs = json.settings.find((s: { key: string; value: string }) => s.key === "businessHours");
      if (hrs) {
        try {
          const parsed = JSON.parse(hrs.value);
          setHoursEnabled(Boolean(parsed.enabled));
          setHoursNote(parsed.note || "");
        } catch {
          // ignore
        }
      }
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveTemplate = async (t: TemplateRow) => {
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: t.id, templateContent: t.content }),
    });
    setMsg(`Plantilla "${t.name}" guardada.`);
  };

  const saveHours = async () => {
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        settingKey: "businessHours",
        settingValue: { enabled: hoursEnabled, note: hoursNote },
      }),
    });
    setMsg("Configuración de horarios guardada.");
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) return;
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword }),
    });
    setNewPassword("");
    setMsg("Contraseña actualizada correctamente.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
          Configuración
        </h1>
        <p className="text-sm text-brand-text">
          Plantillas de WhatsApp, horarios de atención, usuarios y seguridad.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-[6px] bg-brand-green/10 border border-brand-green/30 text-brand-green text-sm font-medium">
          {msg}
        </div>
      )}

      {/* Plantillas WhatsApp */}
      <div className="bg-white rounded-[8px] border border-black/10 p-5 shadow-sm space-y-4">
        <h2 className="font-display text-xl font-bold uppercase">Plantillas de WhatsApp</h2>
        <div className="space-y-4">
          {templates.map((t) => (
            <div key={t.id} className="space-y-2 pb-4 border-b border-black/8 last:border-b-0 last:pb-0">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold">{t.name}</label>
                <button
                  type="button"
                  onClick={() => saveTemplate(t)}
                  className="px-3 py-1.5 rounded-[6px] bg-brand-dark text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar</span>
                </button>
              </div>
              <textarea
                rows={2}
                value={t.content}
                onChange={(e) =>
                  setTemplates((prev) =>
                    prev.map((x) => (x.id === t.id ? { ...x, content: e.target.value } : x))
                  )
                }
                className="w-full p-2.5 rounded-[6px] border border-black/15 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Horarios */}
      <div className="bg-white rounded-[8px] border border-black/10 p-5 shadow-sm space-y-3">
        <h2 className="font-display text-xl font-bold uppercase">Horarios de atención</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={hoursEnabled}
            onChange={(e) => setHoursEnabled(e.target.checked)}
          />
          <span>Mostrar horarios en la web pública (oculto hasta confirmar con el cliente)</span>
        </label>
        <input
          value={hoursNote}
          onChange={(e) => setHoursNote(e.target.value)}
          placeholder="Nota o detalle de horarios (ej: Lunes a Viernes 8:30 a 12:30 / 15:00 a 19:00)"
          className="w-full px-3 py-2 rounded-[6px] border border-black/15 text-sm"
        />
        <button
          type="button"
          onClick={saveHours}
          className="px-4 py-2 rounded-[6px] bg-brand-red text-white text-xs font-semibold"
        >
          Guardar horarios
        </button>
      </div>

      {/* Seguridad / Cambiar contraseña */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-[8px] border border-black/10 p-5 shadow-sm space-y-3">
          <h2 className="font-display text-xl font-bold uppercase flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-brand-red" />
            <span>Cambiar mi contraseña</span>
          </h2>
          <form onSubmit={changePassword} className="space-y-3">
            <input
              type="password"
              required
              minLength={6}
              placeholder="Nueva contraseña (mínimo 6 caracteres)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-[6px] border border-black/15 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-[6px] bg-brand-dark text-white text-xs font-semibold"
            >
              Actualizar contraseña
            </button>
          </form>
        </div>

        <div className="bg-white rounded-[8px] border border-black/10 p-5 shadow-sm space-y-3">
          <h2 className="font-display text-xl font-bold uppercase">Usuarios del panel</h2>
          <ul className="divide-y divide-black/8 text-sm">
            {users.map((u) => (
              <li key={u.id} className="py-2 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs text-brand-text">{u.email}</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-brand-light text-xs font-semibold">
                  {u.role}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
