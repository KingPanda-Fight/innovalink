"use client";

import { useState } from "react";
import { Award, ChevronDown, HelpCircle, Lock, Mail, Scale, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";

const FAQS = [
  {
    q: "¿Cómo funciona la paga fija vs. la paga negociable en los retos?",
    a: "Cada empresa indica al publicar un reto si ofrece una Paga Fija (monto cerrado en Balboas al seleccionar ganador), una Paga Negociable/Variable (monto base sujeto al alcance técnico acordado) o un Reconocimiento (certificado, carta o pasantía).",
  },
  {
    q: "¿Los pagos se realizan dentro de InnovaLink?",
    a: "No. En la versión prototipo, InnovaLink registra el monto, tipo y condiciones de la recompensa, pero la entrega económica se realiza externamente mediante el canal acordado entre la empresa y el ganador (ej. transferencia ACH o Yappy Comercial).",
  },
  {
    q: "¿Cómo se protege la propiedad intelectual de mi propuesta?",
    a: "Tanto al registrarse como al enviar una propuesta, empresa y solucionador aceptan términos claros de Propiedad Intelectual sobre propuestas seleccionadas y no seleccionadas, respaldados por la Ley 64 de 2012 de Derecho de Autor en Panamá.",
  },
  {
    q: "¿Cómo protege InnovaLink mis datos personales?",
    a: "Cumplimos con la Ley 81 de 2019 de Protección de Datos Personales: solicitamos consentimiento informado explícito, ciframos contraseñas con Argon2id, transmitimos vía HTTPS y registramos bitácoras de auditoría.",
  },
];

export default function AyudaPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar active="ayuda" />

      <section className="bg-gradient-to-r from-[#06183c] via-[#0b2a66] to-[#1346a8] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
            <HelpCircle className="h-3.5 w-3.5" /> Centro de Soporte y Normativa
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Ayuda y Reglas de Uso</h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
            Resuelve tus dudas sobre publicación de retos, modalidades de pago, propiedad
            intelectual y protección de datos en Panamá.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6">
        {/* Pilares Legales y Operativos */}
        <section className="grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Award className="h-6 w-6 text-emerald-600" />
            <h2 className="mt-3 font-bold text-slate-900">Recompensas Claras</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Las empresas declaran previamente monto, modalidad (fija o negociable) y condiciones de
              entrega externa.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Scale className="h-6 w-6 text-blue-700" />
            <h2 className="mt-3 font-bold text-slate-900">Propiedad Intelectual</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Reglas transparentes para proteger tanto las ideas no seleccionadas como los
              entregables ganadores.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Lock className="h-6 w-6 text-indigo-700" />
            <h2 className="mt-3 font-bold text-slate-900">Ley 81 de 2019</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Consentimiento informado obligatorio, minimización de datos, hashing Argon2id y control
              de acceso RBAC.
            </p>
          </div>
        </section>

        {/* Acordeón FAQ */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-extrabold text-slate-900">Preguntas Frecuentes</h2>
          <div className="mt-5 divide-y divide-slate-200">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-slate-900"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition ${
                      openIdx === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openIdx === idx && (
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Contacto */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-blue-700 p-6 text-white sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-sky-200" />
            <div>
              <h3 className="font-bold">¿Necesitas soporte técnico o reportar un reclamo?</h3>
              <p className="text-xs text-blue-100">
                Equipo OrvexTec – Las Lomas, Penonomé, Coclé
              </p>
            </div>
          </div>
          <a
            href="mailto:soporte@innovalink.pa"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-800 hover:bg-blue-50"
          >
            <Mail className="h-4 w-4" /> soporte@innovalink.pa
          </a>
        </section>
      </main>
    </div>
  );
}
