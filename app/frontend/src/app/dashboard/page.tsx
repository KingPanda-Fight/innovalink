"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch, ChallengeItem, ProposalItem, UserProfile } from "@/lib/api";

export default function DashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [myProposals, setMyProposals] = useState<ProposalItem[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [criteria, setCriteria] = useState("");
  const [amount, setAmount] = useState("250");
  const [isFixedPay, setIsFixedPay] = useState(true);
  const [estimatedDuration, setEstimatedDuration] = useState("2 semanas");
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
      const deadline = new Date(Date.now() + 14 * 86400 * 1000).toISOString();
      const created = await apiFetch<ChallengeItem>(
        "/challenges",
        {
          method: "POST",
          body: JSON.stringify({
            title,
            description,
            requirements,
            evaluation_criteria: criteria,
            category: "Tecnología",
            estimated_duration: estimatedDuration,
            difficulty: "Intermedio",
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

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <p className="text-slate-700">Debes iniciar sesión para acceder al panel.</p>
        <Link href="/login" className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white">
          Ir a Iniciar Sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Hola, {user.full_name}</h1>
            <p className="text-sm text-slate-500">
              Rol: <span className="font-semibold uppercase text-blue-700">{user.role}</span> ·{" "}
              {user.province ?? "Panamá"}
            </p>
          </div>
          <Link href="/" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
            Ver catálogo de retos
          </Link>
        </div>

        {message && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">{message}</div>
        )}

        {user.role === "empresa" && (
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Publicar nuevo reto de innovación</h2>
            <form onSubmit={handlePublishChallenge} className="mt-4 grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                minLength={5}
                placeholder="Título del reto"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
              />
              <textarea
                required
                minLength={20}
                placeholder="Descripción detallada del problema..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                rows={3}
              />
              <textarea
                required
                minLength={10}
                placeholder="Requisitos técnicos y funcionales"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                rows={2}
              />
              <textarea
                required
                minLength={10}
                placeholder="Criterios de evaluación (ej. 50% impacto, 50% costo)"
                value={criteria}
                onChange={(e) => setCriteria(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                rows={2}
              />
              <input
                type="number"
                min={0}
                placeholder="Recompensa (B/.)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Tiempo estimado (ej. 3 semanas)"
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={isFixedPay ? "fija" : "negociable"}
                onChange={(e) => setIsFixedPay(e.target.value === "fija")}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="fija">Paga Fija</option>
                <option value="negociable">Paga Negociable / Variable</option>
              </select>
              <input
                type="text"
                required
                placeholder="Condiciones de entrega externa"
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 sm:col-span-2"
              >
                Publicar Reto
              </button>
            </form>
          </section>
        )}

        {user.role === "solucionador" && (
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Mis propuestas enviadas ({myProposals.length})</h2>
            <div className="mt-4 space-y-3">
              {myProposals.length === 0 ? (
                <p className="text-sm text-slate-500">Todavía no has enviado propuestas.</p>
              ) : (
                myProposals.map((p) => (
                  <div key={p.id} className="rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-slate-800">{p.title}</h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium uppercase">
                        {p.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{p.summary}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Retos registrados ({challenges.length})</h2>
          <div className="mt-4 space-y-3">
            {challenges.map((ch) => (
              <div key={ch.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
                <div>
                  <h3 className="font-semibold text-slate-800">{ch.title}</h3>
                  <p className="text-xs text-slate-500">
                    {ch.company_name} · Estado: {ch.status}
                  </p>
                </div>
                <span className="text-sm font-semibold text-emerald-700">
                  {ch.reward && ch.reward.amount_balboas > 0 ? `B/. ${ch.reward.amount_balboas.toFixed(2)}` : "Reconocimiento"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
