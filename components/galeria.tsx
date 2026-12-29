"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { IDEAS, productoDeIdea } from "@/lib/ideas";

export function Galeria() {
  const pista = useRef<HTMLUListElement>(null);
  const mover = (dir: number) => pista.current?.scrollBy({ left: dir * pista.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section aria-labelledby="inspirate" className="overflow-hidden pb-16 lg:pb-24">
      <div className="contenedor mb-8 flex items-end justify-between gap-6">
        <div className="grid gap-4">
          <h2 id="inspirate" className="text-4xl sm:text-5xl">Inspírate y crea algo único</h2>
          <p className="max-w-[56ch] text-lg text-tinta">Elige una idea, ábrela en el editor y cámbiale la frase, el color o el dibujo.</p>
        </div>
        <div className="hidden shrink-0 gap-2 sm:flex">
          {[[-1, "Anterior", "M15 5l-7 7 7 7"], [1, "Siguiente", "M9 5l7 7-7 7"]].map(([d, t, path]) => (
            <button key={t} type="button" aria-label={String(t)} onClick={() => mover(Number(d))} className="grid size-12 place-items-center rounded-full bg-lila hover:bg-violeta hover:text-white">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={String(path)} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <ul ref={pista} aria-labelledby="inspirate" className="flex snap-x gap-5 overflow-x-auto px-[max(clamp(16px,4vw,40px),calc((100vw-1240px)/2+40px))] pb-4 scroll-px-[max(clamp(16px,4vw,40px),calc((100vw-1240px)/2+40px))]">
        {IDEAS.map((idea) => (
          <li key={idea.id} className="group relative flex w-[min(78vw,360px)] shrink-0 snap-start flex-col">
            <Image
              src={`/ideas/${idea.id}.webp`}
              alt={`${productoDeIdea(idea)} con la frase "${idea.capas.find((c) => c.tipo === "texto")?.texto?.replace("\n", " ")}"`}
              width={900}
              height={900}
              sizes="360px"
              className="aspect-square rounded-[28px] object-cover"
            />
            <h3 className="mt-4 text-xl">{idea.titulo}</h3>
            <p className="mb-4 mt-1 flex-1 text-tinta">{idea.texto}</p>
            <Link
              href={`/disenar?idea=${idea.id}`}
              aria-label={`Personalizar idea: ${idea.titulo}`}
              className="boton boton-borde w-full after:absolute after:inset-0 group-hover:bg-violeta group-hover:text-white"
            >
              Personalizar {productoDeIdea(idea).toLowerCase()}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
