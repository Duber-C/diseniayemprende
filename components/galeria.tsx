"use client";
import Image from "next/image";
import { useRef } from "react";

const PIEZAS = [
  ["g-mug", "Mug Personalizado", "Diseño exclusivo con tu foto favorita"],
  ["g-camiseta", "Camiseta Creativa", "Tu idea se viste con estilo"],
  ["g-termo", "Termo con Estilo", "Calidez y personalidad en cada viaje"],
  ["g-bolso", "Bolsa de Regalo", "Un detalle que cuenta tu historia"],
  ["g-lienzo", "Lienzo Único", "Espacio para tus ideas más originales"],
  ["g-portavasos", "Portavasos Ilustrados", "Brillo en cada rincón de tu hogar"],
  ["g-caja", "Caja de Sorpresa", "El regalo perfecto para celebrar"],
  ["g-libreta", "Libreta Personal", "Tu herramienta para crear lo imposible"],
];

export function Galeria() {
  const pista = useRef<HTMLUListElement>(null);
  const mover = (dir: number) => pista.current?.scrollBy({ left: dir * pista.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section aria-labelledby="inspirate" className="overflow-hidden pb-16 lg:pb-24">
      <div className="contenedor mb-8 flex items-end justify-between gap-6">
        <h2 id="inspirate" className="text-4xl sm:text-5xl">Inspírate y crea algo único</h2>
        <div className="hidden gap-2 sm:flex">
          {[[-1, "Anterior", "M15 5l-7 7 7 7"], [1, "Siguiente", "M9 5l7 7-7 7"]].map(([d, t, path]) => (
            <button key={t} type="button" aria-label={String(t)} onClick={() => mover(Number(d))} className="grid size-12 place-items-center rounded-full bg-lila hover:bg-violeta hover:text-white">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={String(path)} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <ul ref={pista} tabIndex={0} aria-labelledby="inspirate" className="flex snap-x gap-5 overflow-x-auto px-[max(clamp(16px,4vw,40px),calc((100vw-1240px)/2+40px))] pb-4 scroll-px-[max(clamp(16px,4vw,40px),calc((100vw-1240px)/2+40px))]">
        {PIEZAS.map(([foto, t, d]) => (
          <li key={foto} className="w-[min(78vw,360px)] shrink-0 snap-start">
            <Image src={`/fotos/${foto}.webp`} alt="" width={900} height={900} sizes="360px" className="aspect-[4/5] rounded-[28px] object-cover" />
            <h3 className="mt-4 text-xl">{t}</h3>
            <p className="text-tinta">{d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
