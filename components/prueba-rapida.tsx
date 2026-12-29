"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { capaEjemplo } from "@/lib/mockup";
import { COLORES, EJEMPLOS, PRODUCTOS } from "@/lib/products";
import { Paleta } from "./paleta";
import { VistaMockup } from "./vista-mockup";

export function PruebaRapida() {
  const [producto, setProducto] = useState(PRODUCTOS[1]);
  const [ejemplo, setEjemplo] = useState("sol");
  const [color, setColor] = useState<string>("lila");
  const capas = useMemo(() => [capaEjemplo(ejemplo, producto.id === "gorra" ? 0.4 : 0.78)], [ejemplo, producto]);

  return (
    <section className="bg-lila">
      <div className="contenedor grid items-center gap-8 py-14 md:grid-cols-2 md:gap-14 lg:py-20">
        <VistaMockup
          producto={producto}
          color={color}
          capas={capas}
          etiqueta={`${producto.nombre} con un dibujo de ejemplo`}
          className="rounded-[36px]"
        />
        <div className="grid gap-6">
          <h2 className="text-4xl sm:text-5xl">Míralo antes de imprimirlo</h2>
          <p className="max-w-[52ch] text-lg text-tinta">
            Sube una foto o un SVG y acomódalo sobre el producto. Lo que ves aquí es lo que mandas a hacer. Tu primer diseño es gratis.
          </p>
          <fieldset>
            <legend className="mb-2 font-semibold">Producto</legend>
            <div className="flex flex-wrap gap-2">
              {PRODUCTOS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p === producto}
                  onClick={() => setProducto(p)}
                  className="min-h-11 rounded-full bg-white px-4 font-medium aria-pressed:bg-noche aria-pressed:text-white"
                >
                  {p.nombre}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-semibold">Dibujo de ejemplo</legend>
            <div className="flex flex-wrap gap-2">
              {EJEMPLOS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  aria-label={e.nombre}
                  aria-pressed={e.id === ejemplo}
                  onClick={() => setEjemplo(e.id)}
                  className="size-14 rounded-2xl border-2 border-transparent bg-white p-2 aria-pressed:border-violeta"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/ejemplos/${e.id}.svg`} alt="" className="size-full" />
                </button>
              ))}
            </div>
          </fieldset>
          <Paleta colores={COLORES} valor={color} onCambio={setColor} />
          <Link href={`/disenar?producto=${producto.id}`} className="boton boton-lleno justify-self-start text-lg">
            Subir mi diseño
          </Link>
        </div>
      </div>
    </section>
  );
}
