"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin, Search, Sparkles, Users } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { apiFetch, SolverDirectoryItem } from "@/lib/api";

const AREAS = [
  "Todas",
  "Desarrollo de Software",
  "Diseño UX/UI",
  "Analítica de Datos",
  "Redes y Ciberseguridad",
];

export default function SolucionadoresPage() {
  const [solvers, setSolvers] = useState<SolverDirectoryItem[]>([]);
  const [selectedArea, setSelectedArea] = useState("Todas");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedArea !== "Todas") params.set("area", selectedArea);
        if (query) params.set("q", query);
        const qs = params.toString();
        const data = await apiFetch<SolverDirectoryItem[]>(
          qs ? `/directory/solvers?${qs}` : "/directory/solvers"
        );
        if (active) setSolvers(data);
      } catch {
        if (active) setSolvers([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [selectedArea, query]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar active="solucionadores" />

      <section className="bg-gradient-to-r from-[#06183c] via-[#0b2a66] to-[#1346a8] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
            <Users className="h-3.5 w-3.5" /> Talento Emergente de Panamá
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Directorio de Solucionadores
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
            Filtra por área de especialización para encontrar estudiantes universitarios,
            freelancers y profesionales listos para resolver retos reales.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Botones por Área + Buscador */}
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {AREAS.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => setSelectedArea(area)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  selectedArea === area
                    ? "bg-blue-700 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {area}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre o habilidad..."
              className="w-full rounded-full border border-slate-300 bg-slate-50 py-2 pl-9 pr-4 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Cargando solucionadores...</p>
        ) : solvers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-slate-600">No hay solucionadores registrados en esta área.</p>
            <Link
              href="/register"
              className="mt-3 inline-block text-sm font-bold text-blue-700 hover:underline"
            >
              Regístrate como solucionador
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {solvers.map((s) => (
              <article
                key={s.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <Image
                      src={s.avatar_url || "/images/solvers/solver-1.jpg"}
                      alt={s.full_name}
                      width={72}
                      height={72}
                      className="h-16 w-16 rounded-full border-2 border-blue-100 object-cover shadow-sm"
                    />
                    <div>
                      <h2 className="text-base font-bold text-slate-900">{s.full_name}</h2>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-blue-600" /> {s.province}
                      </p>
                    </div>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    <Sparkles className="h-3 w-3" /> {s.specialty}
                  </span>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    {s.bio || "Profesional disponible para participar en retos de innovación."}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  {s.portfolio_url ? (
                    <a
                      href={s.portfolio_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                    >
                      Ver Portafolio <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <Link
                      href="/dashboard"
                      className="flex w-full items-center justify-center rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
                    >
                      Invitar a un Reto
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
