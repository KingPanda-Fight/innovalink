"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  MapPin,
  Search,
  Send,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { apiFetch, ChallengeItem } from "@/lib/api";

const CATEGORIES = ["Todas", "Software", "Transformación Digital", "Tecnología"];
const PAY_FILTERS = ["Todas", "Paga Fija", "Negociable / Reconocimiento"];

export default function RetosPage() {
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [category, setCategory] = useState("Todas");
  const [payFilter, setPayFilter] = useState("Todas");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<ChallengeItem | null>(null);
  const [propTitle, setPropTitle] = useState("");
  const [propSummary, setPropSummary] = useState("");
  const [acceptedIp, setAcceptedIp] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== "Todas") params.set("category", category);
        if (query) params.set("q", query);
        const qs = params.toString();
        const data = await apiFetch<ChallengeItem[]>(qs ? `/challenges?${qs}` : "/challenges");
        if (active) setChallenges(data);
      } catch {
        if (active) setChallenges([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [category, query]);

  const filtered = challenges.filter((ch) => {
    if (payFilter === "Paga Fija") return ch.reward?.is_fixed_pay === true;
    if (payFilter === "Negociable / Reconocimiento") return ch.reward?.is_fixed_pay === false;
    return true;
  });

  async function handleSendProposal(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setFeedback(null);
    const token = localStorage.getItem("innovalink_token");
    if (!token) {
      setFeedback("Debes iniciar sesión como Solucionador para enviar una propuesta.");
      return;
    }
    try {
      await apiFetch(
        "/proposals",
        {
          method: "POST",
          body: JSON.stringify({
            challenge_id: selected.id,
            title: propTitle,
            summary: propSummary,
            accepted_ip_terms: acceptedIp,
          }),
        },
        token
      );
      setFeedback("¡Propuesta enviada exitosamente! Puedes ver su estado en tu Panel.");
      setPropTitle("");
      setPropSummary("");
      setAcceptedIp(false);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Error al enviar la propuesta.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar active="retos" />

      <section className="bg-gradient-to-r from-[#06183c] via-[#0b2a66] to-[#1346a8] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
            <Compass className="h-3.5 w-3.5" /> Convocatorias de Innovación Abierta
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Catálogo Completo de Retos</h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
            Explora los desafíos publicados por empresas panameñas, revisa su tiempo estimado,
            modalidad de paga (fija o negociable) y postula tu solución.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Filtros */}
        <div className="mb-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    category === cat
                      ? "bg-blue-700 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar reto..."
                className="w-full rounded-full border border-slate-300 bg-slate-50 py-2 pl-9 pr-4 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <span className="text-xs font-semibold text-slate-500">Modalidad de recompensa:</span>
            {PAY_FILTERS.map((pf) => (
              <button
                key={pf}
                type="button"
                onClick={() => setPayFilter(pf)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  payFilter === pf
                    ? "bg-emerald-700 text-white"
                    : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                }`}
              >
                {pf}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Cargando retos...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-slate-600">No hay retos que coincidan con esos filtros.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ch) => (
              <article
                key={ch.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Link href="/empresas" className="flex items-center gap-2.5 group">
                      <Image
                        src={ch.company_logo || "/images/companies/company-1.jpg"}
                        alt={ch.company_name}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-xl border border-slate-200 bg-white object-contain p-0.5"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                          {ch.company_name}
                        </p>
                        <p className="flex items-center gap-1 text-[11px] text-slate-500">
                          <MapPin className="h-3 w-3" /> {ch.company_province || "Panamá"}
                        </p>
                      </div>
                    </Link>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                      {ch.category}
                    </span>
                  </div>

                  <h2 className="mt-4 text-lg font-bold text-slate-900">{ch.title}</h2>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">{ch.description}</p>

                  <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
                      <Clock className="h-3.5 w-3.5 text-blue-600" /> Tiempo: {ch.estimated_duration}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
                      <Layers className="h-3.5 w-3.5 text-indigo-600" /> Nivel: {ch.difficulty}
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-3 border-t border-slate-100 pt-4 text-xs">
                  <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5">
                    <span className="flex items-center gap-1.5 font-bold text-emerald-800">
                      <Award className="h-4 w-4" />
                      {ch.reward && ch.reward.amount_balboas > 0
                        ? `B/. ${ch.reward.amount_balboas.toFixed(2)}`
                        : "Reconocimiento"}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      {ch.reward?.is_fixed_pay ? "Paga Fija" : "Negociable / Variable"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Límite:{" "}
                      {new Date(ch.deadline).toLocaleDateString("es-PA")}
                    </span>
                    <span className="font-bold uppercase text-emerald-700">{ch.status}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelected(ch);
                      setFeedback(null);
                    }}
                    className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                  >
                    Ver Detalles y Postular
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Modal de Detalle y Envío de Propuesta */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <Image
                  src={selected.company_logo || "/images/companies/company-1.jpg"}
                  alt={selected.company_name}
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-xl border border-slate-200 object-contain p-1"
                />
                <div>
                  <span className="text-xs font-bold text-blue-700">{selected.company_name}</span>
                  <h3 className="text-xl font-extrabold text-slate-900">{selected.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-slate-700">
              <p>{selected.description}</p>
              <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <strong className="block text-slate-900">Requisitos técnicos:</strong>
                  <p className="mt-1 text-slate-600">{selected.requirements}</p>
                </div>
                <div>
                  <strong className="block text-slate-900">Criterios de evaluación:</strong>
                  <p className="mt-1 text-slate-600">{selected.evaluation_criteria}</p>
                </div>
              </div>

              {selected.reward && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
                  <div className="flex items-center justify-between font-bold text-emerald-900">
                    <span>
                      Recompensa:{" "}
                      {selected.reward.amount_balboas > 0
                        ? `B/. ${selected.reward.amount_balboas.toFixed(2)}`
                        : "Reconocimiento"}
                    </span>
                    <span>{selected.reward.is_fixed_pay ? "Paga Fija" : "Negociable / Variable"}</span>
                  </div>
                  <p className="mt-1 text-emerald-800">{selected.reward.conditions}</p>
                </div>
              )}

              <form onSubmit={handleSendProposal} className="space-y-3 border-t border-slate-200 pt-4">
                <h4 className="flex items-center gap-1.5 font-bold text-slate-900">
                  <Send className="h-4 w-4 text-blue-600" /> Enviar Propuesta de Solución
                </h4>
                {feedback && (
                  <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-xs font-medium text-blue-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
                  </div>
                )}
                <input
                  type="text"
                  required
                  minLength={5}
                  placeholder="Título de tu propuesta"
                  value={propTitle}
                  onChange={(e) => setPropTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  minLength={20}
                  rows={3}
                  placeholder="Resume tu enfoque técnico, cronograma y valor para la empresa..."
                  value={propSummary}
                  onChange={(e) => setPropSummary(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <label className="flex items-start gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={acceptedIp}
                    onChange={(e) => setAcceptedIp(e.target.checked)}
                    className="mt-0.5"
                  />
                  Acepto las condiciones de Propiedad Intelectual y entrega externa de este reto.
                </label>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-700 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
                >
                  Enviar Propuesta
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
