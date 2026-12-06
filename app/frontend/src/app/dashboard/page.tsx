"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, FileText, PlusCircle, Trophy } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { apiFetch, ChallengeItem, ProposalItem, UserProfile } from "@/lib/api";

export default function DashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [myProposals, setMyProposals] = useState<ProposalItem[]>([]);
  const [selectedChallengeId, setSelectedChallengeId] = useState<number | null>(null);
  const [challengeProposals, setChallengeProposals] = useState<ProposalItem[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [criteria, setCriteria] = useState("");
  const [category, setCategory] = useState("Software");
  const [difficulty, setDifficulty] = useState("Intermedio");
  const [amount, setAmount] = useState("250");
  const [isFixedPay, setIsFixedPay] = useState(true);
  const [estimatedDuration, setEstimatedDuration] = useState("3 semanas");
  const [conditions, setConditions] = useState("Transferencia externa acordada al entregar el prototipo.");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const t = localStorage.getItem("innovalink_token");
    const u = localStorage.getItem("innovalink_user");
    if (t && u) {
      setToken(t);
      const parsed = JSON.parse(u) as UserProfile;
      setUser(parsed);
      apiFetch<ChallengeItem[]>("/challenges").then(setChallenges).catch(() => {});
      if (parsed.role === "solucionador") {
        apiFetch<ProposalItem[]>("/proposals/mine", {}, t).then(setMyProposals).catch(() => {});
      }
    }
  }, []);

  async function handlePublishChallenge(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setMessage(null);
    try {
      const deadline = new Date(Date.now() + 21 * 86400 * 1000).toISOString();
      const created = await apiFetch<ChallengeItem>(
        "/challenges",
        {
          method: "POST",
          body: JSON.stringify({
            title,
            description,
            requirements,
            evaluation_criteria: criteria,
            category,
            estimated_duration: estimatedDuration,
            difficulty,
            deadline,
            reward: {
              reward_type: Number(amount) > 0 ? "economica" : "reconocimiento",
              is_fixed_pay: isFixedPay,
              amount_balboas: Number(amount) || 0,
              conditions,
            },
          }),
        },
        token
      );
      setChallenges((prev) => [created, ...prev]);
      setTitle("");
      setDescription("");
      setRequirements("");
      setCriteria("");
      setMessage("Reto publicado correctamente.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Error al publicar reto");
    }
  }

  async function handleViewProposals(challengeId: number) {
    if (!token) return;
    setSelectedChallengeId(challengeId);
    try {
      const list = await apiFetch<ProposalItem[]>(`/proposals/by-challenge/${challengeId}`, {}, token);
      setChallengeProposals(list);
    } catch {
      setChallengeProposals([]);
    }
  }

  async function handleSelectWinner(proposalId: number) {
    if (!token || !selectedChallengeId) return;
    try {
      await apiFetch(
        "/evaluations",
        {
          method: "POST",
          body: JSON.stringify({
            proposal_id: proposalId,
            score: 95,
            comments: "Propuesta seleccionada como ganadora desde el panel empresarial.",
            select_as_winner: true,
          }),
        },
        token
      );
      setMessage("¡Propuesta ganadora seleccionada y reto cerrado!");
      await handleViewProposals(selectedChallengeId);
      const updated = await apiFetch<ChallengeItem[]>("/challenges");
      setChallenges(updated);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "No se pudo seleccionar ganador");
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar active="dashboard" />
        <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
          <p className="text-base font-semibold text-slate-700">
            Debes iniciar sesión para acceder a tu panel.
          </p>
          <Link
            href="/login"
            className="mt-4 rounded-full bg-blue-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
          >
            Ir a Iniciar Sesión
          </Link>
        </div>
      </div>
    );
  }

  const myCompanyChallenges = challenges.filter((c) => c.company_id === user.id);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar active="dashboard" />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        {/* Cabecera limpia sin botones redundantes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-block rounded-full bg-blue-50 px-3 py-0.5 text-xs font-bold uppercase text-blue-700">
            Panel de {user.role}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Hola, {user.full_name}</h1>
          <p className="text-sm text-slate-500">
            {user.organization_name ? `${user.organization_name} · ` : ""}
            {user.province ?? "Panamá"}
          </p>
        </div>

        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm font-medium text-blue-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-700" /> {message}
          </div>
        )}

        {/* Panel para SOLUCIONADOR */}
        {user.role === "solucionador" && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Mis Propuestas Enviadas</p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">{myProposals.length}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Retos Abiertos Disponibles</p>
                <p className="mt-1 text-3xl font-extrabold text-blue-700">
                  {challenges.filter((c) => c.status === "abierto").length}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Propuestas Ganadoras</p>
                <p className="mt-1 text-3xl font-extrabold text-emerald-600">
                  {myProposals.filter((p) => p.status === "ganadora").length}
                </p>
              </div>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  <FileText className="h-5 w-5 text-blue-700" /> Historial de Mis Propuestas
                </h2>
                <Link href="/retos" className="text-xs font-bold text-blue-700 hover:underline">
                  Postular a un reto →
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                {myProposals.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600">
                    Todavía no has enviado propuestas. Explora el catálogo de{" "}
                    <Link href="/retos" className="font-bold text-blue-700 hover:underline">
                      Retos Abiertos
                    </Link>
                    .
                  </div>
                ) : (
                  myProposals.map((p) => (
                    <div key={p.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-slate-900">{p.title}</h3>
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase ${
                            p.status === "ganadora"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600">{p.summary}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        {/* Panel para EMPRESA (con KPIs iguales al de Solucionador + etiquetas claras en todo el formulario) */}
        {user.role === "empresa" && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Retos Publicados</p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {myCompanyChallenges.length}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Retos Abiertos</p>
                <p className="mt-1 text-3xl font-extrabold text-blue-700">
                  {myCompanyChallenges.filter((c) => c.status === "abierto").length}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Retos Cerrados con Ganador</p>
                <p className="mt-1 text-3xl font-extrabold text-emerald-600">
                  {myCompanyChallenges.filter((c) => c.status === "cerrado").length}
                </p>
              </div>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <PlusCircle className="h-5 w-5 text-blue-700" /> Publicar Nuevo Reto de Innovación
              </h2>
              <form onSubmit={handlePublishChallenge} className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="ch-title" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Título del reto
                  </label>
                  <input
                    id="ch-title"
                    type="text"
                    required
                    minLength={5}
                    placeholder="Ej. Sistema web de inventario y alertas para sucursal"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="ch-desc" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Descripción del problema empresarial
                  </label>
                  <textarea
                    id="ch-desc"
                    required
                    minLength={20}
                    placeholder="Explica la necesidad actual de tu empresa y qué problema deseas resolver..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400"
                    rows={3}
                  />
                </div>

                <div>
                  <label htmlFor="ch-req" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Requisitos técnicos y funcionales
                  </label>
                  <textarea
                    id="ch-req"
                    required
                    minLength={10}
                    placeholder="Ej. Plataforma web responsiva, exportación a PDF/Excel..."
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400"
                    rows={2}
                  />
                </div>

                <div>
                  <label htmlFor="ch-crit" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Criterios de evaluación
                  </label>
                  <textarea
                    id="ch-crit"
                    required
                    minLength={10}
                    placeholder="Ej. Usabilidad 40%, Costo 30%, Viabilidad técnica 30%"
                    value={criteria}
                    onChange={(e) => setCriteria(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400"
                    rows={2}
                  />
                </div>

                <div>
                  <label htmlFor="ch-cat" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Categoría
                  </label>
                  <select
                    id="ch-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  >
                    <option value="Software">Software</option>
                    <option value="Transformación Digital">Transformación Digital</option>
                    <option value="Tecnología">Tecnología</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ch-diff" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Nivel de dificultad
                  </label>
                  <select
                    id="ch-diff"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  >
                    <option value="Básico">Básico</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Avanzado">Avanzado</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ch-amount" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Monto de recompensa (B/.)
                  </label>
                  <input
                    id="ch-amount"
                    type="number"
                    min={0}
                    placeholder="0 si es solo reconocimiento"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label htmlFor="ch-duration" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Tiempo estimado de ejecución
                  </label>
                  <input
                    id="ch-duration"
                    type="text"
                    required
                    placeholder="Ej. 3 semanas / 1 mes"
                    value={estimatedDuration}
                    onChange={(e) => setEstimatedDuration(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label htmlFor="ch-paytype" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Modalidad de paga
                  </label>
                  <select
                    id="ch-paytype"
                    value={isFixedPay ? "fija" : "negociable"}
                    onChange={(e) => setIsFixedPay(e.target.value === "fija")}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  >
                    <option value="fija">Paga Fija</option>
                    <option value="negociable">Paga Negociable / Variable</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ch-cond" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Condiciones de entrega externa
                  </label>
                  <input
                    id="ch-cond"
                    type="text"
                    required
                    placeholder="Ej. Pago por ACH o Yappy al entregar prototipo"
                    value={conditions}
                    onChange={(e) => setConditions(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 sm:col-span-2"
                >
                  Publicar Reto
                </button>
              </form>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900">
                Mis Retos Publicados ({myCompanyChallenges.length})
              </h2>
              <div className="mt-4 space-y-3">
                {myCompanyChallenges.map((ch) => (
                  <div key={ch.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-900">{ch.title}</h3>
                        <p className="text-xs text-slate-500">
                          {ch.estimated_duration} · {ch.category} · Estado:{" "}
                          <span className="font-bold uppercase text-blue-700">{ch.status}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <Award className="h-4 w-4" />
                          {ch.reward && ch.reward.amount_balboas > 0
                            ? `B/. ${ch.reward.amount_balboas.toFixed(2)}`
                            : "Reconocimiento"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleViewProposals(ch.id)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                        >
                          Revisar Propuestas
                        </button>
                      </div>
                    </div>

                    {selectedChallengeId === ch.id && (
                      <div className="mt-4 space-y-2 border-t border-slate-200 pt-3">
                        {challengeProposals.length === 0 ? (
                          <p className="text-xs text-slate-500">Aún no hay propuestas para este reto.</p>
                        ) : (
                          challengeProposals.map((p) => (
                            <div
                              key={p.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white p-3 text-xs shadow-xs"
                            >
                              <div>
                                <p className="font-bold text-slate-900">
                                  {p.title} — <span className="text-blue-700">{p.solver_name}</span>
                                </p>
                                <p className="mt-0.5 text-slate-600">{p.summary}</p>
                              </div>
                              {ch.status !== "cerrado" ? (
                                <button
                                  type="button"
                                  onClick={() => handleSelectWinner(p.id)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
                                >
                                  <Trophy className="h-3.5 w-3.5" /> Elegir Ganador
                                </button>
                              ) : (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold uppercase text-emerald-800">
                                  {p.status}
                                </span>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
