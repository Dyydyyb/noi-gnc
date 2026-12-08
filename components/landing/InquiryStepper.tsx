"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Copy,
  Cpu,
  Gauge,
  HelpCircle,
  Layers,
  MessageCircle,
  Wrench,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/config";
import { RedLineReveal, RevealBlock } from "./MotionPrimitives";

const SERVICE_OPTIONS = [
  { id: "Oblea de GNC", label: "Oblea de GNC", Icon: BadgeCheck },
  { id: "Prueba hidráulica", label: "Prueba hidráulica", Icon: Gauge },
  { id: "Equipo nuevo", label: "Equipo nuevo", Icon: Wrench },
  { id: "Electrónica / válvula", label: "Electrónica / válvula", Icon: Cpu },
  { id: "Más de un servicio", label: "Más de un servicio", Icon: Layers },
  { id: "Otro", label: "Otro", Icon: HelpCircle },
];

const OBLEA_STATUS_OPTIONS = [
  "Ya venció",
  "Vence este mes",
  "En 1 a 3 meses",
  "No sé",
  "Es la primera vez",
];

const DOCS_OPTIONS = ["Sí", "Me faltan", "No sé qué llevar"];

const WHEN_OPTIONS = ["Hoy", "Esta semana", "Estoy averiguando"];

export function InquiryStepper({
  preselectedService,
  extraServices = [],
}: {
  preselectedService?: string | null;
  extraServices?: { id: string; name: string }[];
}) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);

  const [service, setService] = useState("Oblea de GNC");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [plate, setPlate] = useState("");
  const [obleaStatus, setObleaStatus] = useState("Vence este mes");
  const [docsStatus, setDocsStatus] = useState("Sí");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredWhen, setPreferredWhen] = useState("Esta semana");
  const [comments, setComments] = useState("");

  const [customMessage, setCustomMessage] = useState("");
  const [isEdited, setIsEdited] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [savedLeadId, setSavedLeadId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const allOptions = useMemo(() => {
    const baseLabels = new Set(SERVICE_OPTIONS.map((o) => o.label.toLowerCase()));
    const dynamic = extraServices
      .filter((s) => !baseLabels.has(s.name.toLowerCase()) && s.name !== "Instalación de equipo nuevo" && s.name !== "Cambio de electrónica" && s.name !== "Cambio de válvula")
      .map((s) => ({ id: s.name, label: s.name, Icon: Wrench }));
    return [...SERVICE_OPTIONS, ...dynamic];
  }, [extraServices]);

  useEffect(() => {
    if (preselectedService) {
      // Mapear nombres del catálogo si corresponden
      if (preselectedService === "Instalación de equipo nuevo") {
        setService("Equipo nuevo");
      } else if (
        preselectedService === "Cambio de electrónica" ||
        preselectedService === "Cambio de válvula"
      ) {
        setService("Electrónica / válvula");
      } else {
        setService(preselectedService);
      }
      setIsEdited(false);
      setSavedLeadId(null);
    }
  }, [preselectedService]);

  const autoMessage = useMemo(() => {
    const vehicleText = [brand.trim(), model.trim(), year.trim()].filter(Boolean).join(" ") || "vehículo a confirmar";
    const platePart = plate.trim() ? ` (${plate.trim().toUpperCase()})` : "";
    const commentsPart = comments.trim() ? ` ${comments.trim()}.` : "";
    return `Hola Noi GNC! Soy ${name.trim() || "un cliente"}. Quiero consultar por ${service} para mi ${vehicleText}${platePart}. Mi oblea: ${obleaStatus}. Documentación: ${docsStatus}. Me gustaría ir ${preferredWhen}.${commentsPart} ¿Me pasan disponibilidad y qué tengo que llevar? Gracias!`;
  }, [name, service, brand, model, year, plate, obleaStatus, docsStatus, preferredWhen, comments]);

  const finalMessage = isEdited ? customMessage : autoMessage;

  const goToStep = (next: number) => {
    if (next > step) {
      // Validaciones por paso
      const newErrors: Record<string, string> = {};
      if (step === 2) {
        if (!brand.trim()) newErrors.brand = "Ingresá la marca";
        if (!model.trim()) newErrors.model = "Ingresá el modelo";
      }
      if (step === 3) {
        if (!name.trim() || name.trim().length < 2) newErrors.name = "Ingresá tu nombre";
      }
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
      setErrors({});
    }
    if (next === 4 && !isEdited) {
      setCustomMessage(autoMessage);
    }
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const persistLead = async () => {
    if (savedLeadId) return;
    setSaving(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || null,
          vehicleBrand: brand.trim() || null,
          vehicleModel: model.trim() || null,
          vehicleYear: year.trim() || null,
          vehiclePlate: plate.trim().toUpperCase() || null,
          obleaStatus,
          docsStatus,
          preferredWhen,
          serviceInterest: service,
          comments: comments.trim() || null,
          generatedMessage: finalMessage,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSavedLeadId(data.id ?? "saved");
      }
    } catch (err) {
      console.error("Error guardando consulta:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleSendWhatsApp = async () => {
    await persistLead();
    window.open(buildWhatsAppUrl(finalMessage), "_blank", "noopener,noreferrer");
  };

  const handleCopyMessage = async () => {
    await persistLead();
    try {
      await navigator.clipboard.writeText(finalMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const progress = (step / 4) * 100;

  return (
    <section id="consultar" className="py-10 sm:py-16 lg:py-20 bg-brand-light text-brand-dark">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <RevealBlock className="mb-8 sm:mb-10">
          <span className="font-subtitle text-xs font-semibold uppercase tracking-[0.2em] text-brand-red block mb-2">
            Consulta guiada
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
            Armá tu consulta
          </h2>
          <RedLineReveal className="mt-3" />
          <p className="text-brand-text text-sm sm:text-base mt-3 max-w-2xl">
            Completá estos 4 pasos breves y te armamos el mensaje listo para enviar por WhatsApp.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Stepper card */}
          <div className="lg:col-span-8 bg-white rounded-[8px] border border-black/10 shadow-sm overflow-hidden">
            {/* Progress bar */}
            <div className="bg-brand-light px-5 py-3.5 border-b border-black/8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map((s) => (
                  <span
                    key={s}
                    className={`w-7 h-7 rounded-[6px] text-xs font-bold flex items-center justify-center transition-colors ${
                      s === step
                        ? "bg-brand-red text-white"
                        : s < step
                        ? "bg-brand-green text-white"
                        : "bg-black/10 text-brand-text"
                    }`}
                  >
                    {s < step ? <Check className="w-3.5 h-3.5" /> : s}
                  </span>
                ))}
              </div>
              <span className="text-xs font-semibold text-brand-text uppercase tracking-wider">
                Paso {step} de 4
              </span>
            </div>
            <div className="h-1 bg-black/5 w-full">
              <div
                className="h-full bg-brand-red transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="p-5 sm:p-8">
              <AnimatePresence mode="wait" initial={false}>
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: direction * 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -direction * 20 }}
                    transition={{ duration: 0.22 }}
                  >
                    <h3 className="font-display text-2xl font-bold uppercase mb-1">
                      1. ¿Qué necesitás?
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-text mb-4">
                      Elegí el servicio principal de tu consulta.
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                      {allOptions.map((opt) => {
                        const Icon = opt.Icon;
                        const selected = service === opt.label;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setService(opt.label);
                              setIsEdited(false);
                            }}
                            className={`min-h-[72px] p-3 sm:p-4 rounded-[8px] border text-left flex flex-col justify-between transition-all ${
                              selected
                                ? "border-brand-red bg-brand-red/5 ring-1 ring-brand-red"
                                : "border-black/10 hover:border-black/30 bg-white"
                            }`}
                          >
                            <Icon
                              className={`w-5 h-5 mb-2 ${
                                selected ? "text-brand-red" : "text-brand-text"
                              }`}
                              strokeWidth={1.7}
                            />
                            <span className="text-xs sm:text-sm font-semibold text-brand-dark leading-tight">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: direction * 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -direction * 20 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-2xl font-bold uppercase mb-1">
                        2. Tu vehículo
                      </h3>
                      <p className="text-xs sm:text-sm text-brand-text">
                        Contanos qué auto tenés y el estado de la oblea.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="lead-brand" className="block text-xs font-semibold mb-1">
                          Marca *
                        </label>
                        <input
                          id="lead-brand"
                          type="text"
                          value={brand}
                          onChange={(e) => setBrand(e.target.value)}
                          placeholder="Ej: Volkswagen"
                          className="w-full min-h-[44px] px-3 rounded-[6px] border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
                        />
                        {errors.brand && (
                          <span className="text-xs text-brand-red mt-0.5 block">{errors.brand}</span>
                        )}
                      </div>
                      <div>
                        <label htmlFor="lead-model" className="block text-xs font-semibold mb-1">
                          Modelo *
                        </label>
                        <input
                          id="lead-model"
                          type="text"
                          value={model}
                          onChange={(e) => setModel(e.target.value)}
                          placeholder="Ej: Gol Trend"
                          className="w-full min-h-[44px] px-3 rounded-[6px] border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
                        />
                        {errors.model && (
                          <span className="text-xs text-brand-red mt-0.5 block">{errors.model}</span>
                        )}
                      </div>
                      <div>
                        <label htmlFor="lead-year" className="block text-xs font-semibold mb-1">
                          Año
                        </label>
                        <input
                          id="lead-year"
                          type="text"
                          inputMode="numeric"
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                          placeholder="Ej: 2018"
                          className="w-full min-h-[44px] px-3 rounded-[6px] border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
                        />
                      </div>
                      <div>
                        <label htmlFor="lead-plate" className="block text-xs font-semibold mb-1">
                          Dominio (opcional)
                        </label>
                        <input
                          id="lead-plate"
                          type="text"
                          value={plate}
                          onChange={(e) => setPlate(e.target.value)}
                          placeholder="Ej: AC 123 DE"
                          className="w-full min-h-[44px] px-3 rounded-[6px] border border-black/15 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-brand-red"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold mb-1.5">
                        ¿Cuándo vence tu oblea?
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {OBLEA_STATUS_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setObleaStatus(opt)}
                            className={`min-h-[40px] px-2.5 py-2 rounded-[6px] border text-xs font-medium transition-colors ${
                              obleaStatus === opt
                                ? "border-brand-red bg-brand-red text-white"
                                : "border-black/15 bg-white text-brand-dark hover:border-black/35"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold mb-1.5">
                        ¿Tenés DNI y cédula / título?
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {DOCS_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setDocsStatus(opt)}
                            className={`min-h-[40px] px-2 py-2 rounded-[6px] border text-xs font-medium transition-colors ${
                              docsStatus === opt
                                ? "border-brand-green bg-brand-green text-white"
                                : "border-black/15 bg-white text-brand-dark hover:border-black/35"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: direction * 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -direction * 20 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-2xl font-bold uppercase mb-1">
                        3. Tus datos
                      </h3>
                      <p className="text-xs sm:text-sm text-brand-text">
                        ¿Cómo te llamás y cuándo pensás acercarte?
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="lead-name" className="block text-xs font-semibold mb-1">
                          Tu nombre *
                        </label>
                        <input
                          id="lead-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ej: Martín"
                          className="w-full min-h-[44px] px-3 rounded-[6px] border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
                        />
                        {errors.name && (
                          <span className="text-xs text-brand-red mt-0.5 block">{errors.name}</span>
                        )}
                      </div>
                      <div>
                        <label htmlFor="lead-phone" className="block text-xs font-semibold mb-1">
                          Teléfono / WhatsApp (opcional)
                        </label>
                        <input
                          id="lead-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Ej: 2262-123456"
                          className="w-full min-h-[44px] px-3 rounded-[6px] border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold mb-1.5">
                        ¿Cuándo querés venir?
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {WHEN_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setPreferredWhen(opt)}
                            className={`min-h-[44px] px-2.5 py-2 rounded-[6px] border text-xs font-medium transition-colors ${
                              preferredWhen === opt
                                ? "border-brand-red bg-brand-red text-white"
                                : "border-black/15 bg-white text-brand-dark hover:border-black/35"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="lead-comments" className="block text-xs font-semibold mb-1">
                        Comentarios opcionales
                      </label>
                      <textarea
                        id="lead-comments"
                        rows={2}
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder="Ej: Necesito combinar prueba hidráulica y oblea..."
                        className="w-full p-3 rounded-[6px] border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
                      />
                    </div>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, x: direction * 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -direction * 20 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-2xl font-bold uppercase mb-1">
                        4. Tu mensaje listo
                      </h3>
                      <p className="text-xs sm:text-sm text-brand-text">
                        Podés editarlo antes de enviarlo por WhatsApp o copiarlo.
                      </p>
                    </div>

                    <textarea
                      aria-label="Mensaje autogenerado para WhatsApp"
                      rows={5}
                      value={finalMessage}
                      onChange={(e) => {
                        setIsEdited(true);
                        setCustomMessage(e.target.value);
                      }}
                      className="w-full p-3.5 rounded-[8px] border border-black/15 bg-brand-light text-sm text-brand-dark leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-red"
                    />

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleSendWhatsApp}
                        className="flex-1 min-h-[48px] bg-brand-whatsapp hover:brightness-95 text-brand-dark font-bold px-5 py-3 rounded-[6px] inline-flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                      >
                        <MessageCircle className="w-5 h-5" strokeWidth={2} />
                        <span>{saving ? "Registrando..." : "Enviar por WhatsApp"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleCopyMessage}
                        className="min-h-[48px] px-5 py-3 rounded-[6px] border border-brand-dark/20 hover:bg-brand-light text-brand-dark font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        {copied ? <Check className="w-4 h-4 text-brand-green" /> : <Copy className="w-4 h-4" />}
                        <span>{copied ? "¡Copiado!" : "Copiar mensaje"}</span>
                      </button>
                    </div>

                    {savedLeadId && (
                      <p className="text-xs text-brand-green font-medium">
                        Tu consulta quedó registrada correctamente.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Footer buttons */}
              <div className="flex items-center justify-between pt-6 mt-6 border-t border-black/8">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => goToStep(step - 1)}
                    className="min-h-[44px] px-4 py-2 rounded-[6px] border border-black/15 hover:bg-brand-light text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Atrás</span>
                  </button>
                ) : (
                  <div />
                )}

                {step < 4 && (
                  <button
                    type="button"
                    onClick={() => goToStep(step + 1)}
                    className="min-h-[44px] px-6 py-2.5 rounded-[6px] bg-brand-red hover:bg-brand-red-hover text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <span>Siguiente</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Live summary sidebar (desktop) */}
          <aside className="hidden lg:block lg:col-span-4 bg-brand-dark text-white rounded-[8px] p-6 border border-black/10 sticky top-24">
            <span className="font-subtitle text-[11px] uppercase tracking-[0.2em] text-brand-red font-semibold block mb-2">
              Resumen en vivo
            </span>
            <h4 className="font-display text-2xl font-bold uppercase mb-4">Tu consulta</h4>
            <dl className="space-y-3 text-sm border-t border-white/10 pt-4">
              <div className="flex justify-between gap-2">
                <dt className="text-white/60">Servicio:</dt>
                <dd className="font-semibold text-right">{service}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-white/60">Vehículo:</dt>
                <dd className="font-semibold text-right">
                  {[brand, model, year].filter(Boolean).join(" ") || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-white/60">Oblea:</dt>
                <dd className="font-semibold text-right">{obleaStatus}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-white/60">Documentación:</dt>
                <dd className="font-semibold text-right">{docsStatus}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-white/60">Cuándo:</dt>
                <dd className="font-semibold text-right">{preferredWhen}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
