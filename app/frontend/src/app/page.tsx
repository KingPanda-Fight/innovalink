"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Building2, Calendar, Lightbulb, Search, ShieldCheck } from "lucide-react";
import { apiFetch, ChallengeItem } from "@/lib/api";

export default function HomePage() {
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await apiFetch<ChallengeItem[]>(
          query ? `/challenges?q=${encodeURIComponent(query)}` : "/challenges"
        );
        if (active) {
          setChallenges(data);
          setError(null);
        }
      } catch {
        if (active) {
          setError("Conecta el backend en http://localhost:8000 para ver los retos en vivo.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [query]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-blue-700">
            <Lightbulb className="h-6 w-6" />
            <span>InnovaLink</span>
          </Link>
          <nav className="flex items-center gap-3 text-sm font-medium">
            <Link href="/dashboard" className="rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100">
              Panel
            </Link>
            <Link href="/login" className="rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100">
              Iniciar sesión
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-800"
            >
              Registrarse
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <section className="mb-10 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-800 p-8 text-white shadow-sm">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <ShieldCheck className="h-4 w-4" /> Innovación Abierta · Panamá (Coclé y Veraguas)
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Conectamos PYMES locales con talento emergente
            </h1>
            <p className="mt-3 text-blue-100">
              Publica retos empresariales reales o envía propuestas de solución para ganar experiencia,
              fortalecer tu portafolio y obtener recompensas.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-blue-800 hover:bg-blue-50"
              >
                Participar como Solucionador o Empresa
              </Link>
              <Link
                href="/dashboard"
                className="rounded-lg border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Ir a mi Panel
              </Link>
            </div>
          </div>
        </section>

        <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-bold text-slate-800">Retos Disponibles</h2>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar retos por título o tema..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-slate-500">Cargando retos...</p>
        ) : challenges.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-slate-600">Aún no hay retos publicados.</p>
            <Link href="/dashboard" className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:underline">
              Publicar el primer reto
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {challenges.map((ch) => (
              <article
                key={ch.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">{ch.category}</span>
                    <span className="uppercase text-slate-500">{ch.status}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-slate-900">{ch.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <Building2 className="h-3.5 w-3.5" /> {ch.company_name}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm text-slate-600">{ch.description}</p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <Award className="h-4 w-4" />
                      {ch.reward && ch.reward.amount_balboas > 0
                        ? `B/. ${ch.reward.amount_balboas.toFixed(2)}`
                        : "Reconocimiento"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(ch.deadline).toLocaleDateString("es-PA")}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
