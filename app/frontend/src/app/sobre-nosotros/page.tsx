"use client";

import { Building2, Eye, Globe, GraduationCap, MapPin, ShieldCheck, Target, Users } from "lucide-react";
import { Navbar } from "@/components/Navbar";

const TEAM = [
  { name: "Kevin Sánchez", role: "Patrocinador Principal – Orizon", area: "Vicepresidencia de Tecnología" },
  { name: "Carlos Mendoza", role: "Patrocinador Interno – OrvexTec", area: "Dirección de Innovación y Estrategia" },
  { name: "Wilmer Morales", role: "Gerente / Administrador del Proyecto", area: "Planificación, Riesgos y Control" },
  { name: "Eduardo Sánchez", role: "Equipo de Desarrollo", area: "Backend FastAPI, BD PostgreSQL y Seguridad" },
  { name: "Elian Montenegro", role: "Equipo de Desarrollo", area: "Middleware, Interfaces UI y Documentación" },
];

export default function SobreNosotrosPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar active="sobre" />

      <section className="bg-gradient-to-r from-[#06183c] via-[#0b2a66] to-[#1346a8] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
            <Building2 className="h-3.5 w-3.5" /> OrvexTec – Orvex Technologies
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Sobre Nosotros</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-blue-100 sm:text-base">
            OrvexTec es una empresa privada panameña dedicada al desarrollo de software y
            transformación digital. En alianza con Orizon y la Universidad Tecnológica de Panamá
            (Centro Regional de Coclé), impulsamos InnovaLink para cerrar la brecha entre las
            PYMES locales y el talento emergente.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6">
        {/* Misión y Visión */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900">Nuestra Misión</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Desarrollar soluciones tecnológicas accesibles, seguras y escalables que impulsen la
              competitividad de las pequeñas y medianas empresas panameñas, conectando sus
              desafíos reales con el talento emergente mediante plataformas digitales de innovación
              abierta.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="inline-flex rounded-xl bg-sky-50 p-3 text-sky-600">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900">Nuestra Visión</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Consolidarnos como el referente regional en las Provincias Centrales de Panamá en el
              desarrollo de software empresarial y ecosistemas digitales colaborativos que integren
              a la empresa privada, la academia y los profesionales independientes.
            </p>
          </div>
        </section>

        {/* Localización e Infraestructura */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                <MapPin className="h-4 w-4" /> Sede Operativa
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                Las Lomas, Penonomé – Provincia de Coclé
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Nuestras operaciones están diseñadas para un centro tecnológico de 100 m² con 5
                estaciones de desarrollo, estación administrativa, sala de reuniones, red
                empresarial segmentada (Wi-Fi 6 + Gigabit Ethernet) y respaldo eléctrico continuo,
                atendiendo principalmente a PYMES de Coclé, Veraguas y Provincias Centrales.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-blue-50 p-4">
                <GraduationCap className="mx-auto h-5 w-5 text-blue-700" />
                <p className="mt-2 text-xs font-bold text-slate-900">ODS 4</p>
                <p className="text-[11px] text-slate-500">Educación práctica</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-4">
                <Users className="mx-auto h-5 w-5 text-emerald-700" />
                <p className="mt-2 text-xs font-bold text-slate-900">ODS 8</p>
                <p className="text-[11px] text-slate-500">Trabajo decente</p>
              </div>
              <div className="rounded-xl bg-indigo-50 p-4">
                <Globe className="mx-auto h-5 w-5 text-indigo-700" />
                <p className="mt-2 text-xs font-bold text-slate-900">ODS 9</p>
                <p className="text-[11px] text-slate-500">Innovación PYME</p>
              </div>
            </div>
          </div>
        </section>

        {/* Equipo y Liderazgo */}
        <section>
          <h2 className="text-2xl font-extrabold text-slate-900">Equipo y Liderazgo del Proyecto</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((m) => (
              <div key={m.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-700 text-sm font-bold text-white">
                    {m.name
                      .split(" ")
                      .map((p) => p[0])
                      .join("")}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{m.name}</h3>
                    <p className="text-xs font-semibold text-blue-700">{m.role}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-500">{m.area}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
            <p className="text-sm font-medium">
              Proyecto desarrollado bajo metodología tradicional (Modelo en V) y estándares de
              seguridad web.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
