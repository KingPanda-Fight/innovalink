"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, Compass, MapPin, Search } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { apiFetch, CompanyDirectoryItem } from "@/lib/api";

const SECTORS = ["Todas", "Alimentos y Bebidas", "Tecnología", "Agroindustria", "Comercio", "Servicios"];

export default function EmpresasPage() {
  const [companies, setCompanies] = useState<CompanyDirectoryItem[]>([]);
  const [selectedSector, setSelectedSector] = useState("Todas");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedSector !== "Todas") params.set("sector", selectedSector);
        if (query) params.set("q", query);
        const qs = params.toString();
        const data = await apiFetch<CompanyDirectoryItem[]>(
          qs ? `/directory/companies?${qs}` : "/directory/companies"
        );
        if (active) setCompanies(data);
      } catch {
        if (active) setCompanies([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [selectedSector, query]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar active="empresas" />

      <section className="bg-gradient-to-r from-[#06183c] via-[#0b2a66] to-[#1346a8] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
            <Building2 className="h-3.5 w-3.5" /> PYMES Aliadas en Provincias Centrales
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Empresas Participantes
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
            Explora las empresas locales por sector industrial, conoce sus iniciativas y postula a
            sus retos de innovación abierta.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Botones por Sector + Buscador */}
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {SECTORS.map((sector) => (
              <button
                key={sector}
                type="button"
                onClick={() => setSelectedSector(sector)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  selectedSector === sector
                    ? "bg-blue-700 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {sector}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar empresa..."
              className="w-full rounded-full border border-slate-300 bg-slate-50 py-2 pl-9 pr-4 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Cargando empresas...</p>
        ) : companies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-slate-600">No hay empresas registradas en este sector.</p>
            <Link
              href="/register"
              className="mt-3 inline-block text-sm font-bold text-blue-700 hover:underline"
            >
              Registrar mi empresa
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {companies.map((c) => (
              <article
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <Image
                      src={c.logo_url || "/images/companies/company-1.jpg"}
                      alt={c.organization_name}
                      width={72}
                      height={72}
                      className="h-16 w-16 rounded-2xl border border-slate-200 bg-white object-contain p-1 shadow-sm"
                    />
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">{c.organization_name}</h2>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-blue-600" /> {c.province}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-700">
                      {c.sector}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <Compass className="h-3.5 w-3.5" /> {c.challenges_count} reto(s)
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {c.bio || "Empresa local comprometida con la innovación abierta en Panamá."}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <Link
                    href="/#retos"
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                  >
                    Explorar sus Retos <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
