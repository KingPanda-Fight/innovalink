"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Building2,
  ChevronDown,
  Compass,
  HelpCircle,
  Home,
  Info,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Search,
  Settings,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { apiFetch, UserProfile } from "@/lib/api";

interface NavbarProps {
  active?: "inicio" | "retos" | "solucionadores" | "empresas" | "sobre" | "ayuda" | "dashboard" | "settings";
}

export function Navbar({ active = "inicio" }: NavbarProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rawUser = localStorage.getItem("innovalink_user");
    const token = localStorage.getItem("innovalink_token");
    if (rawUser && token) {
      try {
        setUser(JSON.parse(rawUser) as UserProfile);
      } catch {
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  async function handleLogout() {
    setMenuOpen(false);
    localStorage.removeItem("innovalink_token");
    localStorage.removeItem("innovalink_user");
    setUser(null);
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/");
    router.refresh();
  }

  const linkClass = (key: string) =>
    active === key
      ? "flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-2 text-white shadow-sm"
      : "flex items-center gap-1.5 rounded-full px-3.5 py-2 text-slate-600 transition hover:bg-white hover:text-blue-700";

  const initials = user
    ? user.full_name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() || "")
        .join("")
    : "";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/images/logo-innovalink.jpg"
            alt="InnovaLink Logo"
            width={42}
            height={42}
            className="h-10 w-10 rounded-xl object-cover shadow-sm"
          />
          <div>
            <span className="block text-lg font-extrabold leading-none tracking-tight text-slate-900">
              Innova<span className="text-blue-600">Link</span>
            </span>
            <span className="text-[11px] font-medium text-slate-500">Conecta. Innova. Crece.</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full bg-slate-100/80 p-1 text-xs font-semibold lg:flex">
          <Link href="/" className={linkClass("inicio")}>
            <Home className="h-3.5 w-3.5" /> Inicio
          </Link>
          <Link href="/retos" className={linkClass("retos")}>
            <Compass className="h-3.5 w-3.5" /> Retos
          </Link>
          <Link href="/solucionadores" className={linkClass("solucionadores")}>
            <Users className="h-3.5 w-3.5" /> Solucionadores
          </Link>
          <Link href="/empresas" className={linkClass("empresas")}>
            <Building2 className="h-3.5 w-3.5" /> Empresas
          </Link>
          <Link href="/sobre-nosotros" className={linkClass("sobre")}>
            <Info className="h-3.5 w-3.5" /> Sobre Nosotros
          </Link>
          <Link href="/ayuda" className={linkClass("ayuda")}>
            <HelpCircle className="h-3.5 w-3.5" /> Ayuda
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 text-xs font-semibold sm:text-sm">
          <Link
            href="/retos"
            aria-label="Buscar retos"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 sm:flex"
          >
            <Search className="h-4 w-4" />
          </Link>

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-1.5 pr-3 text-slate-800 transition hover:border-blue-500 hover:bg-white"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-700 text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[120px] truncate text-xs font-bold sm:inline">
                  {user.full_name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                >
                  <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                    <p className="truncate text-sm font-bold text-slate-900">{user.full_name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-blue-800">
                      {user.role}
                    </span>
                  </div>

                  <div className="py-1.5 text-xs font-medium text-slate-700">
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <LayoutDashboard className="h-4 w-4 text-slate-400" /> Mi Panel ({user.role === "empresa" ? "Retos" : "Propuestas"})
                    </Link>
                    <Link
                      href="/settings?tab=profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <User className="h-4 w-4 text-slate-400" /> Perfil Público
                    </Link>
                    <Link
                      href="/settings?tab=account"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Mail className="h-4 w-4 text-slate-400" /> Cuenta y Correo
                    </Link>
                    <Link
                      href="/settings?tab=security"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <KeyRound className="h-4 w-4 text-slate-400" /> Contraseña, 2FA y Passkeys
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Settings className="h-4 w-4 text-slate-400" /> Settings
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 py-1.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Cerrar sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-slate-700 transition hover:border-blue-600 hover:text-blue-700"
              >
                Iniciar Sesión
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-white transition hover:bg-blue-700"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
