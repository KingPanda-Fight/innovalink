"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  Handshake,
  Lightbulb,
  Link2,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import {
  apiFetch,
  ChallengeItem,
  CompanyDirectoryItem,
  SolverDirectoryItem,
} from "@/lib/api";

export default function HomePage() {
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [solvers, setSolvers] = useState<SolverDirectoryItem[]>([]);
  const [companies, setCompanies] = useState<CompanyDirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [chData, solData, compData] = await Promise.all([
          apiFetch<ChallengeItem[]>("/challenges"),
          apiFetch<SolverDirectoryItem[]>("/directory/solvers"),
          apiFetch<CompanyDirectoryItem[]>("/directory/companies"),
        ]);
        if (active) {
          setChallenges(chData);
          setSolvers(solData);
          setCompanies(compData);
        }
      } catch {
        // Fallback silencioso si el backend no está encendido aún
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar active="inicio" />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#06183c] via-[#0b2a66] to-[#1346a8] pb-24 pt-14 text-white sm:pb-28 sm:pt-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300">
              <span className="h-0.5 w-6 bg-sky-400" />
              Plataforma de Retos de Innovación Abierta
            </div>

            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Conectando ideas, <br />
              impulsando el <span className="italic text-sky-400">futuro</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-blue-100/90 sm:text-lg">
              InnovaLink es el puente entre empresas que buscan innovar y el talento que quiere
              transformar ideas en soluciones reales para Panamá.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/retos"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-sky-500/25 transition hover:brightness-110"
              >
                <Rocket className="h-4 w-4" />
                Explorar Retos
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Lightbulb className="h-4 w-4 text-sky-300" />
                Publicar un Reto
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-slate-950/40 shadow-2xl">
              <Image
                src="/images/hero-innovalink.jpg"
                alt="InnovaLink conectando empresas y talento en Panamá"
                width={640}
                height={440}
                priority
                className="h-72 w-full object-cover sm:h-80"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06183c]/90 via-transparent to-transparent" />
              <span className="absolute right-3 top-3 rounded-full bg-sky-400/25 px-3 py-1 text-xs font-semibold italic text-sky-100 backdrop-blur-md">
                Innovación sin límites
              </span>
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-xs backdrop-blur-md">
                <div>
                  <span className="font-bold text-white">{challenges.length} retos activos</span>
                  <span className="ml-2 text-blue-200">· {companies.length} PYMES · {solvers.length} talentos</span>
                </div>
                <span className="flex items-center gap-1 font-semibold text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Ley 81/2019
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Barra Flotante de 4 Pilares */}
      <section className="relative z-20 mx-auto -mt-14 max-w-6xl px-4 sm:px-6">
        <div className="grid divide-y divide-slate-200 rounded-2xl border border-slate-200/80 bg-white shadow-xl sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          <Link href="/empresas" className="flex items-start gap-3.5 p-6 transition hover:bg-slate-50">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <Handshake className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Empresas</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Publica tus retos y encuentra soluciones innovadoras.
              </p>
            </div>
          </Link>

          <Link href="/solucionadores" className="flex items-start gap-3.5 p-6 transition hover:bg-slate-50">
            <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
              <Rocket className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Talento</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Demuestra tu talento y participa en retos reales.
              </p>
            </div>
          </Link>

          <Link href="/retos" className="flex items-start gap-3.5 p-6 transition hover:bg-slate-50">
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-700">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Oportunidades</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Construye tu portafolio y conecta con empresas.
              </p>
            </div>
          </Link>

          <Link href="/sobre-nosotros" className="flex items-start gap-3.5 p-6 transition hover:bg-slate-50">
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Innovación</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Impulsa el desarrollo de Panamá.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Sección ¿Cómo funciona? */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <h2 className="text-3xl font-extrabold text-slate-900">
              ¿Cómo <span className="text-blue-600">funciona?</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Es simple. En solo unos pasos, puedes ser parte del cambio.
            </p>
            <Link
              href="/sobre-nosotros"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-800"
            >
              Conoce más <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
            {[
              { step: 1, title: "Publica un Reto", desc: "Las empresas comparten sus necesidades de innovación.", icon: Building2 },
              { step: 2, title: "Explora y Propón", desc: "El talento presenta soluciones creativas y viables.", icon: Users },
              { step: 3, title: "Evalúa y Selecciona", desc: "Elige la mejor propuesta según los criterios.", icon: Star },
              { step: 4, title: "¡Innova y Crece!", desc: "Convierte ideas en resultados reales.", icon: Trophy },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative flex flex-col items-center text-center">
                  <span className="mb-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-blue-200 bg-white text-blue-700 shadow-sm">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
                  {idx < 3 && (
                    <ChevronRight className="absolute -right-3 top-12 hidden h-5 w-5 text-slate-300 lg:block" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vitrina Portfolio: Retos Vinculados a Empresas */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Portafolio de Oportunidades
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Retos Destacados de Empresas Locales
              </h2>
            </div>
            <Link
              href="/retos"
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
            >
              Ver todos los retos <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Cargando vitrina de retos...</p>
          ) : challenges.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">
              Inicia el backend para visualizar los retos vinculados a las empresas.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {challenges.slice(0, 3).map((ch) => (
                <article
                  key={ch.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Image
                          src={ch.company_logo || "/images/companies/company-1.jpg"}
                          alt={ch.company_name}
                          width={36}
                          height={36}
                          className="h-9 w-9 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-800">{ch.company_name}</p>
                          <p className="text-[11px] text-slate-500">{ch.company_province || "Panamá"}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                        {ch.category}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-slate-900">{ch.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-600">{ch.description}</p>
                  </div>

                  <div className="mt-6 space-y-3 border-t border-slate-200 pt-4 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Clock className="h-3.5 w-3.5 text-blue-600" /> {ch.estimated_duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        Cierra {new Date(ch.deadline).toLocaleDateString("es-PA")}
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2">
                      <span className="flex items-center gap-1.5 font-bold text-emerald-800">
                        <Award className="h-4 w-4" />
                        {ch.reward && ch.reward.amount_balboas > 0
                          ? `B/. ${ch.reward.amount_balboas.toFixed(2)}`
                          : "Reconocimiento"}
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 shadow-xs">
                        {ch.reward?.is_fixed_pay ? "Paga Fija" : "Negociable / Variable"}
                      </span>
                    </div>

                    <Link
                      href="/retos"
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 font-bold text-white transition hover:bg-blue-700"
                    >
                      Explorar Reto <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Portfolio del Ecosistema: Talento y Empresas */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Talento Destacado</h3>
              <Link href="/solucionadores" className="text-xs font-bold text-blue-700 hover:underline">
                Ver todos →
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {solvers.slice(0, 4).map((s) => (
                <div key={s.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <Image
                    src={s.avatar_url || "/images/solvers/solver-1.jpg"}
                    alt={s.full_name}
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">{s.full_name}</p>
                    <p className="truncate text-[11px] font-medium text-blue-700">{s.specialty}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Empresas Aliadas</h3>
              <Link href="/empresas" className="text-xs font-bold text-blue-700 hover:underline">
                Ver todas →
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {companies.slice(0, 3).map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src={c.logo_url || "/images/companies/company-1.jpg"}
                      alt={c.organization_name}
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900">{c.organization_name}</p>
                      <p className="text-[11px] text-slate-500">{c.sector} · {c.province}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                    {c.challenges_count} reto(s)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer / Barra de Aliados */}
      <footer className="bg-gradient-to-r from-[#06183c] via-[#0b2a66] to-[#0f357e] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-white/10 p-2.5 text-sky-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold">Unidos por la innovación</h3>
              <p className="mt-0.5 text-xs text-blue-200">
                Empresas, talento y tecnología trabajando juntos.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-bold text-blue-100">
            <span className="flex items-center gap-2 border-l border-white/20 pl-5">
              <Sparkles className="h-4 w-4 text-sky-300" /> Orizon
            </span>
            <span className="flex items-center gap-2 border-l border-white/20 pl-5">
              <Link2 className="h-4 w-4 text-sky-300" /> OrvexTec
            </span>
            <span className="flex items-center gap-2 border-l border-white/20 pl-5">
              <Building2 className="h-4 w-4 text-sky-300" /> UTP · Universidad Tecnológica de Panamá
            </span>
            <span className="flex items-center gap-2 border-l border-white/20 pl-5 text-xs font-semibold text-sky-200">
              🇵🇦 Panamá avanza con innovación
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
