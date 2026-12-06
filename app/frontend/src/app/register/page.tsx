"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"empresa" | "solucionador">("solucionador");
  const [fullName, setFullName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [province, setProvince] = useState("Coclé");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [consentLey81, setConsentLey81] = useState(false);
  const [acceptedIpTerms, setAcceptedIpTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
          full_name: fullName,
          role,
          organization_name: role === "empresa" ? organizationName : null,
          province,
          consent_ley81: consentLey81,
          accepted_ip_terms: acceptedIpTerms,
        }),
      });
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar el registro");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#06183c] via-[#0b2a66] to-[#1346a8] px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-white p-8 shadow-2xl">
        <h1 className="text-2xl font-bold text-slate-900">Crear cuenta en InnovaLink</h1>
        <p className="mt-1 text-sm text-slate-500">
          Únete como PYME o como talento emergente (estudiante, freelancer o profesional).
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("solucionador")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                role === "solucionador"
                  ? "border-blue-700 bg-blue-50 text-blue-800"
                  : "border-slate-300 text-slate-700"
              }`}
            >
              Solucionador
            </button>
            <button
              type="button"
              onClick={() => setRole("empresa")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                role === "empresa"
                  ? "border-blue-700 bg-blue-50 text-blue-800"
                  : "border-slate-300 text-slate-700"
              }`}
            >
              Empresa (PYME)
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Nombre completo</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {role === "empresa" && (
            <div>
              <label className="block text-sm font-medium text-slate-700">Nombre de la empresa</label>
              <input
                type="text"
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700">Provincia</label>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Coclé">Coclé</option>
              <option value="Veraguas">Veraguas</option>
              <option value="Herrera">Herrera</option>
              <option value="Los Santos">Los Santos</option>
              <option value="Panamá">Panamá</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Correo electrónico</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800">Contraseña (mín. 8 caracteres)</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-10 text-sm font-medium text-slate-900 placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                className="absolute right-2.5 top-1.5 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={consentLey81}
                onChange={(e) => setConsentLey81(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Acepto la Política de Privacidad y el tratamiento de datos personales conforme a la{" "}
                <strong>Ley 81 de 2019</strong> de Panamá.
              </span>
            </label>
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={acceptedIpTerms}
                onChange={(e) => setAcceptedIpTerms(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Acepto las condiciones de <strong>Propiedad Intelectual</strong> y el acuerdo de entrega externa
                de recompensas.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-700 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {loading ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-blue-700 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
