"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { pesos, plural } from "@/lib/config";
import { actualizarDemo, borrarTrabajo, useDemo, type Diseno, type Pedido } from "@/lib/demo-store";
import { colorDe, productoDe } from "@/lib/products";
import { useConfig } from "./config";
import { Dialogo } from "./dialogo";
import { PedidoDialogo } from "./pedido-dialogo";

const fecha = (t: number) => new Date(t).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

// El pedido avanza solo, para que la demostración se sienta viva.
const ETAPAS = ["Recibido", "En producción", "Enviado"];
const etapa = (p: Pedido, ahora: number) => (ahora - p.fecha < 60_000 ? 0 : ahora - p.fecha < 300_000 ? 1 : 2);

export function Cuenta() {
  const config = useConfig();
  const demo = useDemo();
  const [ahora, setAhora] = useState(0);
  const [pedir, setPedir] = useState<Diseno | null>(null);
  const [cancelar, setCancelar] = useState(false);
  const [borrar, setBorrar] = useState<Diseno | null>(null);

  useEffect(() => {
    const marcar = () => setAhora(Date.now());
    const primero = setTimeout(marcar, 0);
    const t = setInterval(marcar, 10_000);
    return () => {
      clearTimeout(primero);
      clearInterval(t);
    };
  }, []);

  if (!ahora) return <p className="contenedor min-h-[70vh] py-16 text-lg">Abriendo tu cuenta…</p>;

  const plan = config.planes.find((p) => p.id === demo.plan?.id);
  const usadas = Math.min(demo.plan?.usadas ?? 0, plan?.impresiones ?? 0);
  const renueva = demo.plan ? new Date(demo.plan.desde) : null;
  if (renueva) while (renueva.getTime() < ahora) renueva.setMonth(renueva.getMonth() + 1);

  return (
    <>
      <section className="bg-noche text-white">
        <div className="contenedor grid gap-8 py-12 lg:grid-cols-2 lg:items-end lg:py-16">
          <div>
            <h1 className="text-5xl sm:text-6xl">Mi cuenta</h1>
            <p className="mt-4 text-xl text-lila">
              {plan ? `Membresía ${plan.nombre}, ${pesos(plan.precio)} al mes. Se renueva el ${fecha(renueva!.getTime())}.` : "Aún no tienes membresía. Tu primer diseño es gratis."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/#membresias" className="boton bg-sol text-noche hover:bg-white">{plan ? "Cambiar de membresía" : "Ver membresías"}</Link>
              {plan && <button type="button" onClick={() => setCancelar(true)} className="boton border-[1.5px] border-white/50 hover:bg-white/10">Cancelar membresía</button>}
            </div>
          </div>
          {plan && (
            <div>
              <p className="flex items-baseline justify-between gap-4 text-xl">
                <span><strong className="font-titulo text-6xl text-sol">{plan.impresiones - usadas}</strong> {plan.impresiones - usadas === 1 ? "impresión disponible" : "impresiones disponibles"}</span>
                <span className="text-lila">{usadas} de {plan.impresiones} usadas</span>
              </p>
              <div role="progressbar" aria-label="Impresiones usadas" aria-valuemin={0} aria-valuemax={plan.impresiones} aria-valuenow={usadas} className="mt-4 h-4 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-sol" style={{ width: `${(usadas / plan.impresiones) * 100}%` }} />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="contenedor py-12 lg:py-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-4xl">Mis diseños</h2>
          <Link href="/disenar" className="boton boton-lleno">{demo.disenos.length ? "Abrir el editor" : "Hacer mi primer diseño"}</Link>
        </div>
        {demo.disenos.length === 0 ? (
          <p className="rounded-[28px] bg-lila-claro p-8 text-lg text-tinta">Aquí aparecerán los diseños que guardes, listos para mandar a imprimir.</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {demo.disenos.map((d) => {
              const p = productoDe(d.producto);
              return (
                <li key={d.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.miniatura} alt={`${p.nombre} con tu diseño`} className="aspect-square w-full rounded-[28px] object-cover" />
                  <h3 className="mt-4 text-xl">{p.nombre}, color {colorDe(d.color).nombre.toLowerCase()}</h3>
                  <p className="text-tinta">Guardado el {fecha(d.fecha)}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setPedir(d)} className="boton boton-lleno px-5">Imprimir</button>
                    <Link href={`/disenar?diseno=${d.id}`} className="boton boton-borde px-5">Editar</Link>
                    <button type="button" onClick={() => setBorrar(d)} className="boton px-4 text-error hover:bg-lila-claro">Eliminar</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="contenedor pb-16 lg:pb-24">
        <h2 className="mb-6 text-4xl">Mis pedidos</h2>
        {demo.pedidos.length === 0 ? (
          <p className="rounded-[28px] bg-lila-claro p-8 text-lg text-tinta">Todavía no has mandado nada a imprimir.</p>
        ) : (
          <ul className="grid gap-3">
            {demo.pedidos.map((p) => {
              const e = etapa(p, ahora);
              return (
                <li key={p.id} className="grid items-center gap-x-6 gap-y-4 rounded-[28px] bg-lila-claro p-4 sm:grid-cols-[96px_minmax(0,1fr)_minmax(0,1.2fr)] sm:p-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.miniatura} alt="" className="size-24 rounded-2xl object-cover" />
                  <div>
                    <p className="text-lg font-bold">{p.cantidad} × {productoDe(p.producto).nombre}{p.talla ? `, talla ${p.talla}` : ""}</p>
                    <p className="text-tinta">Pedido {p.id.toUpperCase()}, {fecha(p.fecha)}</p>
                    <p className="text-tinta">{p.total ? pesos(p.total) : plural(p.incluidas, "impresión incluida", "impresiones incluidas")}</p>
                  </div>
                  <ol className="grid grid-cols-3 gap-2" aria-label="Estado del pedido">
                    {ETAPAS.map((t, i) => (
                      <li key={t} aria-current={i === e ? "step" : undefined} className={`text-sm ${i === e ? "font-bold" : "text-tinta"}`}>
                        <span className={`mb-2 block h-2 rounded-full ${i <= e ? "bg-violeta" : "bg-linea"}`} />
                        {t}
                      </li>
                    ))}
                  </ol>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-6 text-sm text-tinta">Demostración: tu membresía, diseños y pedidos se guardan solo en este navegador.</p>
      </section>

      {pedir && <PedidoDialogo diseno={pedir} onCerrar={() => setPedir(null)} />}
      {cancelar && (
        <Dialogo titulo="¿Cancelar tu membresía?" onCerrar={() => setCancelar(false)}>
          <p className="text-lg text-tinta">Pierdes las impresiones que te quedan este mes. Tus diseños y pedidos se conservan.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="boton boton-lleno" onClick={() => { actualizarDemo((d) => ({ ...d, plan: null })); setCancelar(false); }}>Cancelar membresía</button>
            <button type="button" className="boton boton-borde" onClick={() => setCancelar(false)}>Conservarla</button>
          </div>
        </Dialogo>
      )}
      {borrar && (
        <Dialogo titulo="¿Eliminar este diseño?" onCerrar={() => setBorrar(null)}>
          <p className="text-lg text-tinta">No se puede recuperar. Los pedidos que ya hiciste con él siguen en tu cuenta.</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="boton boton-lleno"
              onClick={() => {
                actualizarDemo((d) => ({ ...d, disenos: d.disenos.filter((x) => x.id !== borrar.id) }));
                void borrarTrabajo(borrar.id).catch(() => null);
                setBorrar(null);
              }}
            >
              Eliminar diseño
            </button>
            <button type="button" className="boton boton-borde" onClick={() => setBorrar(null)}>Conservarlo</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}
