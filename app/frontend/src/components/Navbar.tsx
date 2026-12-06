"use client";

import Link from "next/link";
import Image from "next/image";
import { Building2, Compass, HelpCircle, Home, Info, Search, UserPlus, Users } from "lucide-react";

interface NavbarProps {
  active?: "inicio" | "retos" | "solucionadores" | "empresas" | "sobre" | "ayuda";
}

export function Navbar({ active = "inicio" }: NavbarProps) {
  const linkClass = (key: string) =>
    active === key
      ? "flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-2 text-white shadow-sm"
      : "flex items-center gap-1.5 rounded-full px-3.5 py-2 text-slate-600 transition hover:bg-white hover:text-blue-700";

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
        </div>
      </div>
    </header>
  );
}
