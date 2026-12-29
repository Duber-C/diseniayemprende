"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

const ENLACES = [
  ["/#productos", "Productos"],
  ["/#como-funciona", "Cómo funciona"],
  ["/#membresias", "Membresías"],
  ["/#encuesta", "Encuesta"],
  ["/mi-cuenta", "Mi cuenta"],
];

export function Encabezado() {
  const menu = useRef<HTMLDetailsElement>(null);
  const cerrar = () => menu.current?.removeAttribute("open");
  return (
    <header className="sticky top-0 z-30 border-b border-linea bg-white">
      <div className="contenedor flex h-[72px] items-center justify-between gap-4">
        <Link href="/" aria-label="Diseña y Emprende, inicio" className="shrink-0">
          <Image src="/logo.svg" alt="" width={130} height={40} unoptimized preload />
        </Link>
        <nav aria-label="Principal" className="hidden gap-1 lg:flex">
          {ENLACES.map(([href, t]) => (
            <Link key={href} href={href} className="rounded-full px-4 py-2.5 font-medium hover:bg-lila-claro">
              {t}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/disenar" className="boton boton-lleno px-5 max-[380px]:px-4">
            Diseñar gratis
          </Link>
          <details ref={menu} className="group relative lg:hidden">
            <summary aria-label="Menú" className="grid size-12 list-none place-items-center rounded-full hover:bg-lila-claro [&::-webkit-details-marker]:hidden">
              <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path className="group-open:hidden" d="M4 7h16M4 12h16M4 17h16" />
                <path className="hidden group-open:block" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </summary>
            <nav aria-label="Menú" className="absolute right-0 top-14 grid w-60 rounded-2xl border border-linea bg-white p-2 shadow-xl">
              {ENLACES.map(([href, t]) => (
                <Link key={href} href={href} onClick={cerrar} className="rounded-xl px-4 py-3 font-medium hover:bg-lila-claro">
                  {t}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
