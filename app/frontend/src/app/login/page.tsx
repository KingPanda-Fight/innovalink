"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startAuthentication } from "@simplewebauthn/browser";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Fingerprint, KeyRound, Lock, Mail } from "lucide-react";
import { apiFetch, UserProfile } from "@/lib/api";

interface LoginResponse {
  requires_2fa: boolean;
  challenge_token?: string;
  demo_code?: string;
  access_token?: string;
  user?: UserProfile;
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "2fa" | "forgot_request" | "forgot_confirm">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);

  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function completeSession(token: string, user: UserProfile) {
    localStorage.setItem("innovalink_token", token);
    localStorage.setItem("innovalink_user", JSON.stringify(user));
    router.push("/dashboard");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await apiFetch<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (res.requires_2fa && res.challenge_token) {
        setChallengeToken(res.challenge_token);
        setDemoCode(res.demo_code ?? null);
        setMode("2fa");
      } else if (res.access_token && res.user) {
        completeSession(res.access_token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2FA(e: React.FormEvent) {
    e.preventDefault();
    if (!challengeToken) return;
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ access_token: string; user: UserProfile }>("/auth/login/2fa", {
        method: "POST",
        body: JSON.stringify({ challenge_token: challengeToken, code: otpCode }),
      });
      completeSession(res.access_token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Código 2FA inválido o expirado");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasskeyLogin() {
    setError(null);
    setLoading(true);
    try {
      const options = await apiFetch<Parameters<typeof startAuthentication>[0]["optionsJSON"]>(
        "/auth/passkeys/login/options",
        {
          method: "POST",
          body: JSON.stringify({ email: email || null }),
        }
      );
      const assertion = await startAuthentication({ optionsJSON: options });
      const res = await apiFetch<{ access_token: string; user: UserProfile }>(
        "/auth/passkeys/login/verify",
        {
          method: "POST",
          body: JSON.stringify({
            credential: assertion,
            challenge: options.challenge,
          }),
        }
      );
      completeSession(res.access_token, res.user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo autenticar con Passkey en este dispositivo"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotRequest(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string; demo_code?: string }>("/auth/password-reset/request", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setDemoCode(res.demo_code ?? null);
      setMode("forgot_confirm");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo solicitar el código");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string }>("/auth/password-reset/confirm", {
        method: "POST",
        body: JSON.stringify({ email, code: resetCode, new_password: newPassword }),
      });
      setSuccessMsg(res.message);
      setResetCode("");
      setNewPassword("");
      setDemoCode(null);
      setMode("login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo restablecer la contraseña");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#06183c] via-[#0b2a66] to-[#1346a8] px-4 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-white shadow-2xl md:grid-cols-12">
        <div className="hidden flex-col justify-between bg-gradient-to-b from-[#08204d] to-[#103b8c] p-8 text-white md:col-span-5 md:flex">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-sky-200 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> Volver al inicio
            </Link>
            <div className="mt-8 flex items-center gap-3">
              <Image
                src="/images/logo-innovalink.jpg"
                alt="InnovaLink"
                width={46}
                height={46}
                className="h-11 w-11 rounded-xl object-cover shadow-md"
              />
              <div>
                <p className="text-xl font-extrabold leading-none">
                  Innova<span className="text-sky-300">Link</span>
                </p>
                <p className="mt-1 text-xs text-blue-200">Conecta. Innova. Crece.</p>
              </div>
            </div>
            <h2 className="mt-8 text-2xl font-bold leading-snug">
              Impulsa proyectos reales con empresas y talento de Panamá.
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-blue-100/90">
              Publica retos empresariales, envía propuestas innovadoras y gestiona recompensas de
              forma transparente.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-blue-100">
            <p className="font-bold text-white">Acceso flexible</p>
            <p className="mt-1">
              Puedes ingresar con tu contraseña habitual, código de verificación o Passkey biométrica.
            </p>
          </div>
        </div>

        <div className="p-8 sm:p-10 md:col-span-7">
          <div className="mb-4 md:hidden">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
              <ArrowLeft className="h-3.5 w-3.5" /> Volver al inicio
            </Link>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900">
            {mode === "2fa"
              ? "Verificación en dos pasos"
              : mode === "forgot_request" || mode === "forgot_confirm"
                ? "Recuperar contraseña"
                : "Bienvenido de nuevo"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {mode === "2fa"
              ? "Ingresa el código de 6 dígitos generado para confirmar tu acceso."
              : mode === "forgot_request"
                ? "Ingresa tu correo electrónico para generar un código de recuperación."
                : mode === "forgot_confirm"
                  ? "Ingresa el código recibido y define tu nueva contraseña."
                  : "Inicia sesión en tu cuenta de empresa o solucionador."}
          </p>

          {successMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> {successMsg}
            </div>
          )}

          {error && (
            <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {mode === "login" && (
            <>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-sm font-semibold text-slate-800">
                    Correo electrónico
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      placeholder="correo@ejemplo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="block text-sm font-semibold text-slate-800">
                      Contraseña
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setSuccessMsg(null);
                        setMode("forgot_request");
                      }}
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Tu contraseña"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                      className="absolute right-2.5 top-2 rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
                >
                  {loading ? "Validando..." : "Ingresar"}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3 text-xs font-medium text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                <span>O accede sin contraseña</span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <button
                type="button"
                onClick={handlePasskeyLogin}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-sm font-bold text-slate-800 transition hover:border-blue-600 hover:bg-blue-50 disabled:opacity-50"
              >
                <Fingerprint className="h-4 w-4 text-blue-700" />
                Iniciar sesión con Passkey
              </button>
            </>
          )}

          {mode === "2fa" && (
            <form onSubmit={handleVerify2FA} className="mt-6 space-y-4">
              {demoCode && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
                  <strong>Código de verificación generado:</strong>{" "}
                  <span className="font-mono text-sm font-bold tracking-widest">{demoCode}</span>
                </div>
              )}
              <div>
                <label htmlFor="otp-code" className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                  <KeyRound className="h-4 w-4 text-blue-700" /> Código de 6 dígitos
                </label>
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-center font-mono text-lg font-bold tracking-widest text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {loading ? "Verificando..." : "Verificar Código"}
              </button>
            </form>
          )}

          {mode === "forgot_request" && (
            <form onSubmit={handleForgotRequest} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-sm font-semibold text-slate-800">
                  Correo electrónico de tu cuenta
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white hover:bg-blue-800"
              >
                {loading ? "Enviando..." : "Generar Código de Recuperación"}
              </button>
              <button
                type="button"
                onClick={() => setMode("login")}
                className="w-full text-center text-xs font-semibold text-slate-600 hover:underline"
              >
                ← Volver a Iniciar Sesión
              </button>
            </form>
          )}

          {mode === "forgot_confirm" && (
            <form onSubmit={handleForgotConfirm} className="mt-6 space-y-4">
              {demoCode && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
                  <strong>Código de recuperación (entorno local):</strong>{" "}
                  <span className="font-mono text-sm font-bold tracking-widest">{demoCode}</span>
                </div>
              )}
              <div>
                <label htmlFor="reset-code" className="block text-sm font-semibold text-slate-800">
                  Código de 6 dígitos
                </label>
                <input
                  id="reset-code"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  placeholder="000000"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-center font-mono text-lg font-bold tracking-widest text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="reset-new-pass" className="block text-sm font-semibold text-slate-800">
                  Nueva contraseña (mín. 8 caracteres, mayúscula, minúscula y número)
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="reset-new-pass"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Nueva contraseña segura"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm font-medium text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Mostrar u ocultar contraseña"
                    className="absolute right-2.5 top-2 rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white hover:bg-emerald-800"
              >
                {loading ? "Guardando..." : "Restablecer Contraseña"}
              </button>
              <button
                type="button"
                onClick={() => setMode("login")}
                className="w-full text-center text-xs font-semibold text-slate-600 hover:underline"
              >
                Cancelar
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            ¿No tienes cuenta?{" "}
            <Link href="/register" className="font-bold text-blue-700 hover:underline">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
