"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startRegistration } from "@simplewebauthn/browser";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Lock,
  Mail,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { apiFetch, UserProfile } from "@/lib/api";

type SettingsTab = "profile" | "account" | "security";

interface PasskeyItem {
  id: number;
  device_name: string;
  created_at: string;
}

function SettingsContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as SettingsTab) || "profile";
  const [tab, setTab] = useState<SettingsTab>(initialTab);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [passkeys, setPasskeys] = useState<PasskeyItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Perfil público
  const [organizationName, setOrganizationName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [province, setProvince] = useState("Coclé");
  const [bio, setBio] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");

  // Cuenta y correo
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  // Contraseña
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  // Passkey nombre
  const [deviceName, setDeviceName] = useState("Mi navegador / Windows Hello");

  useEffect(() => {
    const tParam = searchParams.get("tab") as SettingsTab | null;
    if (tParam && ["profile", "account", "security"].includes(tParam)) {
      setTab(tParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const t = localStorage.getItem("innovalink_token");
    if (!t) return;
    setToken(t);

    apiFetch<UserProfile & { sector_or_specialty?: string; bio?: string; portfolio_url?: string }>(
      "/auth/me",
      {},
      t
    )
      .then((fresh) => {
        setUser(fresh);
        localStorage.setItem("innovalink_user", JSON.stringify(fresh));
        setFullName(fresh.full_name || "");
        setEmail(fresh.email || "");
        setOrganizationName(fresh.organization_name || "");
        setSpecialty(fresh.sector_or_specialty || "");
        setProvince(fresh.province || "Coclé");
        setBio(fresh.bio || "");
        setPortfolioUrl(fresh.portfolio_url || "");
      })
      .catch(() => {});

    apiFetch<PasskeyItem[]>("/auth/passkeys", {}, t)
      .then(setPasskeys)
      .catch(() => {});
  }, []);

  function notify(ok: string | null, err: string | null = null) {
    setMessage(ok);
    setError(err);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      const updated = await apiFetch<UserProfile>(
        "/auth/me/profile",
        {
          method: "PUT",
          body: JSON.stringify({
            organization_name: organizationName || null,
            sector_or_specialty: specialty || null,
            province,
            bio: bio || null,
            portfolio_url: portfolioUrl || null,
          }),
        },
        token
      );
      setUser(updated);
      localStorage.setItem("innovalink_user", JSON.stringify(updated));
      notify("Perfil público actualizado correctamente.");
    } catch (err) {
      notify(null, err instanceof Error ? err.message : "Error al actualizar perfil");
    }
  }

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      const updated = await apiFetch<UserProfile>(
        "/auth/me/account",
        {
          method: "PUT",
          body: JSON.stringify({ full_name: fullName, email }),
        },
        token
      );
      setUser(updated);
      localStorage.setItem("innovalink_user", JSON.stringify(updated));
      notify("Nombre y correo electrónico actualizados.");
    } catch (err) {
      notify(null, err instanceof Error ? err.message : "No se pudo actualizar la cuenta");
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      await apiFetch(
        "/auth/me/password",
        {
          method: "POST",
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        },
        token
      );
      setCurrentPassword("");
      setNewPassword("");
      notify("Contraseña actualizada correctamente.");
    } catch (err) {
      notify(null, err instanceof Error ? err.message : "No se pudo cambiar la contraseña");
    }
  }

  async function handleToggle2FA() {
    if (!token || !user) return;
    try {
      const updated = await apiFetch<UserProfile>(
        "/auth/2fa/toggle",
        { method: "POST", body: JSON.stringify({ enabled: !user.two_factor_enabled }) },
        token
      );
      setUser(updated);
      localStorage.setItem("innovalink_user", JSON.stringify(updated));
      notify(
        updated.two_factor_enabled
          ? "2FA por código aleatorio ACTIVADO."
          : "2FA desactivado."
      );
    } catch (err) {
      notify(null, err instanceof Error ? err.message : "No se pudo cambiar 2FA");
    }
  }

  async function handleAddPasskey() {
    if (!token) return;
    try {
      const options = await apiFetch<Parameters<typeof startRegistration>[0]["optionsJSON"]>(
        "/auth/passkeys/register/options",
        { method: "POST" },
        token
      );
      const attestation = await startRegistration({ optionsJSON: options });
      await apiFetch(
        "/auth/passkeys/register/verify",
        {
          method: "POST",
          body: JSON.stringify({ credential: attestation, device_name: deviceName }),
        },
        token
      );
      const list = await apiFetch<PasskeyItem[]>("/auth/passkeys", {}, token);
      setPasskeys(list);
      notify("Passkey agregada correctamente a tu cuenta.");
    } catch (err) {
      notify(null, err instanceof Error ? err.message : "Error al registrar Passkey");
    }
  }

  async function handleDeletePasskey(id: number) {
    if (!token) return;
    try {
      await apiFetch(`/auth/passkeys/${id}`, { method: "DELETE" }, token);
      setPasskeys((prev) => prev.filter((p) => p.id !== id));
      notify("Passkey eliminada.");
    } catch (err) {
      notify(null, err instanceof Error ? err.message : "No se pudo eliminar la Passkey");
    }
  }

  if (!user) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
        <p className="text-base font-semibold text-slate-700">
          Inicia sesión para administrar la configuración de tu cuenta.
        </p>
        <Link
          href="/login"
          className="mt-4 rounded-full bg-blue-700 px-6 py-2.5 text-sm font-bold text-white"
        >
          Ir a Iniciar Sesión
        </Link>
      </div>
    );
  }

  const navBtn = (id: SettingsTab, label: string, Icon: typeof User) => (
    <button
      type="button"
      onClick={() => {
        setTab(id);
        notify(null, null);
      }}
      className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
        tab === id
          ? "bg-blue-50 text-blue-700 border-l-4 border-blue-700"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      <Icon className="h-4 w-4" /> {label}
    </button>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Configuración de Cuenta</h1>
          <p className="text-sm text-slate-500">
            Administra tu perfil público, correo electrónico, contraseña, 2FA y Passkeys.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          ← Volver a Mi Panel
        </Link>
      </div>

      {message && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {message}
        </div>
      )}
      {error && (
        <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-12">
        {/* Sidebar estilo GitHub Settings */}
        <aside className="space-y-1.5 md:col-span-3">
          {navBtn("profile", "Perfil Público", User)}
          {navBtn("account", "Cuenta y Correo", Mail)}
          {navBtn("security", "Contraseña y Seguridad", Shield)}
        </aside>

        {/* Panel Derecho */}
        <div className="space-y-6 md:col-span-9">
          {tab === "profile" && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="border-b border-slate-100 pb-3 text-lg font-bold text-slate-900">
                Perfil Público
              </h2>
              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                {user.role === "empresa" && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-800">
                      Nombre de la Empresa
                    </label>
                    <input
                      type="text"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                    />
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-semibold text-slate-800">
                      {user.role === "empresa" ? "Sector" : "Área de Especialización"}
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Desarrollo de Software"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-800">Provincia</label>
                    <select
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                    >
                      <option value="Coclé">Coclé</option>
                      <option value="Veraguas">Veraguas</option>
                      <option value="Herrera">Herrera</option>
                      <option value="Los Santos">Los Santos</option>
                      <option value="Panamá">Panamá</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800">Biografía</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800">
                    URL de Portafolio / Sitio Web
                  </label>
                  <input
                    type="url"
                    placeholder="https://github.com/tu-usuario"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
                >
                  Guardar Perfil
                </button>
              </form>
            </section>
          )}

          {tab === "account" && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="border-b border-slate-100 pb-3 text-lg font-bold text-slate-900">
                Cuenta y Correo Electrónico
              </h2>
              <form onSubmit={handleSaveAccount} className="mt-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800">Nombre completo</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800">
                    Correo electrónico principal
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
                >
                  Actualizar Cuenta
                </button>
              </form>
            </section>
          )}

          {tab === "security" && (
            <>
              {/* Cambiar Contraseña */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 text-lg font-bold text-slate-900">
                  <Lock className="h-5 w-5 text-blue-700" /> Cambiar Contraseña
                </h2>
                <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-800">
                      Contraseña actual
                    </label>
                    <input
                      type={showPasswords ? "text" : "password"}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-800">
                      Nueva contraseña (mín. 8 caracteres, mayúscula, minúscula y número)
                    </label>
                    <div className="relative mt-1">
                      <input
                        type={showPasswords ? "text" : "password"}
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm font-medium text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords((p) => !p)}
                        aria-label="Mostrar u ocultar contraseñas"
                        className="absolute right-2.5 top-2 rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                      >
                        {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    Actualizar Contraseña
                  </button>
                </form>
              </section>

              {/* 2FA */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                      <KeyRound className="h-5 w-5 text-blue-700" /> Autenticación de Dos Factores (2FA)
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      Genera un código aleatorio de 6 dígitos en cada inicio de sesión.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggle2FA}
                    className={`rounded-xl px-4 py-2 text-xs font-bold text-white ${
                      user.two_factor_enabled
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-emerald-700 hover:bg-emerald-800"
                    }`}
                  >
                    {user.two_factor_enabled ? "Desactivar 2FA" : "Activar 2FA"}
                  </button>
                </div>
              </section>

              {/* Passkeys */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 text-lg font-bold text-slate-900">
                  <Fingerprint className="h-5 w-5 text-blue-700" /> Passkeys (WebAuthn)
                </h2>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={deviceName}
                    onChange={(e) => setDeviceName(e.target.value)}
                    placeholder="Nombre del dispositivo"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddPasskey}
                    className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800"
                  >
                    + Agregar Passkey
                  </button>
                </div>

                <div className="mt-4 space-y-2">
                  {passkeys.length === 0 ? (
                    <p className="text-xs text-slate-500">No tienes Passkeys registradas todavía.</p>
                  ) : (
                    passkeys.map((pk) => (
                      <div
                        key={pk.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{pk.device_name}</p>
                          <p className="text-slate-500">
                            Registrada el {new Date(pk.created_at).toLocaleDateString("es-PA")}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePasskey(pk.id)}
                          aria-label="Eliminar Passkey"
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar active="settings" />
      <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Cargando configuración...</div>}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
