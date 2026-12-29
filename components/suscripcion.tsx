"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { pesos, plural } from "@/lib/config";
import { actualizarDemo, useDemo } from "@/lib/demo-store";
import { useConfig } from "./config";
import { esperar, PagoDemo } from "./pago-demo";

export function Suscripcion() {
  const config = useConfig();
  const demo = useDemo();
  const params = useSearchParams();
  const volver = params.get("volver") === "disenar";
  const [estado, setEstado] = useState<"formulario" | "procesando" | "lista">("formulario");
  const plan = config.planes.find((p) => p.id === params.get("plan")) ?? config.planes[0];
  const planId = plan.id;
  const yaLaTiene = demo.plan?.id === planId;

  async function activar(e: React.FormEvent) {
    e.preventDefault();
    if (estado === "procesando") return;
    setEstado("procesando");
    await esperar(1500);
    // Al cambiar de plan se conservan las impresiones ya usadas este mes.
    actualizarDemo((d) => ({ ...d, plan: { id: planId, desde: d.plan?.desde ?? Date.now(), usadas: d.plan?.usadas ?? 0 } }));
    setEstado("lista");
    window.scrollTo({ top: 0 });
  }

  if (yaLaTiene) {
    return (
      <div className="contenedor grid min-h-[70vh] content-center justify-items-start gap-6 py-16" role="status">
        <h1 className="text-5xl sm:text-7xl">{estado === "lista" ? "¡Tu membresía está activa!" : `Ya tienes la membresía ${plan.nombre}`}</h1>
        <p className="max-w-[50ch] text-xl text-tinta">
          Con {plan.nombre} tienes diseños ilimitados y {plural(plan.impresiones, "impresión", "impresiones")} al mes.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/disenar" className="boton boton-lleno text-lg">{volver ? "Volver a mi diseño" : "Empezar a diseñar"}</Link>
          <Link href="/mi-cuenta" className="boton boton-borde text-lg">Ver mi cuenta</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="contenedor grid items-start gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-16 lg:py-16">
      <div className="grid gap-6">
        <h1 className="text-5xl sm:text-6xl">Membresía {plan.nombre}</h1>
        <p className="flex items-baseline gap-4">
          <span className="font-titulo text-[clamp(6rem,16vw,11rem)] font-extrabold leading-[0.8] text-violeta">{plan.impresiones}</span>
          <span className="text-2xl font-medium leading-tight">{plan.impresiones === 1 ? "impresión" : "impresiones"}<br />cada mes</span>
        </p>
        <ul className="grid gap-2 text-lg text-tinta">
          <li>Diseños ilimitados en todos los productos</li>
          <li>Vista previa antes de cada impresión</li>
          <li>Impresiones adicionales a {pesos(config.precioImpresion)}</li>
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">Cambiar a:</span>
          {config.planes.filter((p) => p.id !== planId).map((p) => (
            <Link key={p.id} href={`/suscribirse?plan=${p.id}${volver ? "&volver=disenar" : ""}`} className="inline-flex min-h-11 items-center rounded-full bg-lila px-4 font-medium hover:bg-white">
              {p.nombre}, {plural(p.impresiones, "impresión", "impresiones")}
            </Link>
          ))}
        </div>
      </div>
      <form onSubmit={activar} className="grid gap-5 rounded-[32px] bg-white p-5 sm:p-8">
        <label className="grid gap-1 font-medium">Nombre<input required name="nombre" autoComplete="name" maxLength={80} className="campo" /></label>
        <label className="grid gap-1 font-medium">Correo<input required type="email" name="correo" autoComplete="email" maxLength={120} className="campo" /></label>
        <PagoDemo />
        <p className="flex items-baseline justify-between text-xl font-bold"><span>Total al mes</span><span>{pesos(plan.precio)}</span></p>
        <button className="boton boton-lleno text-lg" disabled={estado === "procesando"}>
          {estado === "procesando" ? "Activando tu membresía…" : "Activar membresía"}
        </button>
      </form>
    </div>
  );
}
