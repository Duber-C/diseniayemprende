"use client";
import Link from "next/link";
import { useState } from "react";
import { enlaceWhatsapp, pesos, plural } from "@/lib/config";
import { actualizarDemo, nuevoId, useDemo, type Diseno, type Pedido } from "@/lib/demo-store";
import { colorDe, productoDe } from "@/lib/products";
import { useConfig } from "./config";
import { Dialogo } from "./dialogo";
import { IconoRed } from "./iconos";
import { esperar, PagoDemo } from "./pago-demo";

export function PedidoDialogo({ diseno, onCerrar }: { diseno: Diseno; onCerrar: () => void }) {
  const config = useConfig();
  const demo = useDemo();
  const producto = productoDe(diseno.producto);
  const [cantidad, setCantidad] = useState(1);
  const [talla, setTalla] = useState("M");
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState<Pedido | null>(null);

  const plan = config.planes.find((p) => p.id === demo.plan?.id);
  const restantes = plan && demo.plan ? Math.max(0, plan.impresiones - demo.plan.usadas) : 0;
  const incluidas = Math.min(restantes, cantidad);
  const total = (cantidad - incluidas) * config.precioImpresion;

  if (hecho) {
    const mensaje = `¡Hola! Hice el pedido ${hecho.id.toUpperCase()}: ${hecho.cantidad} × ${producto.nombre} color ${colorDe(diseno.color).nombre.toLowerCase()}${hecho.talla ? `, talla ${hecho.talla}` : ""}. Les comparto mi diseño.`;
    return (
      <Dialogo titulo="¡Pedido recibido!" onCerrar={onCerrar}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={diseno.miniatura} alt={`${producto.nombre} con tu diseño`} className="aspect-[4/3] w-full rounded-3xl object-cover" />
        <p className="text-lg">
          Tu pedido <strong>{hecho.id.toUpperCase()}</strong> ya está en tu cuenta. Como esto es una demostración, no se imprimirá de verdad.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Link href="/mi-cuenta" onClick={onCerrar} className="boton boton-lleno">Ver mis pedidos</Link>
          <a href={enlaceWhatsapp(config, mensaje)} target="_blank" rel="noopener noreferrer" className="boton boton-borde">
            <IconoRed red="whatsapp" className="size-5" /> Escribir por WhatsApp
          </a>
        </div>
      </Dialogo>
    );
  }

  async function confirmar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    await esperar(1300);
    const pedido: Pedido = {
      id: nuevoId(), disenoId: diseno.id, producto: diseno.producto, miniatura: diseno.miniatura,
      talla: producto.tallas ? talla : undefined, cantidad, incluidas, total, fecha: Date.now(),
    };
    actualizarDemo((d) => ({
      ...d,
      pedidos: [pedido, ...d.pedidos],
      plan: d.plan && { ...d.plan, usadas: d.plan.usadas + incluidas },
    }));
    setHecho(pedido);
  }

  return (
    <Dialogo titulo="Mandar a imprimir" onCerrar={onCerrar}>
      <form onSubmit={confirmar} className="grid gap-5">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={diseno.miniatura} alt={`${producto.nombre} con tu diseño`} className="size-32 rounded-2xl object-cover sm:size-40" />
          <div>
            <p className="text-xl font-bold">{producto.nombre}</p>
            <p className="text-tinta">Color {colorDe(diseno.color).nombre.toLowerCase()}</p>
          </div>
        </div>

        {producto.tallas && (
          <fieldset>
            <legend className="mb-2 font-semibold">Talla</legend>
            <div className="flex flex-wrap gap-2">
              {producto.tallas.map((t) => (
                <button key={t} type="button" aria-pressed={t === talla} onClick={() => setTalla(t)} className="size-12 rounded-xl bg-lila-claro font-semibold aria-pressed:bg-noche aria-pressed:text-white">{t}</button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex items-center justify-between">
          <span className="font-semibold">Cantidad</span>
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Quitar uno" disabled={cantidad <= 1} onClick={() => setCantidad(cantidad - 1)} className="size-12 rounded-full bg-lila-claro text-2xl disabled:opacity-40">−</button>
            <output aria-live="polite" className="w-12 text-center text-xl font-bold">{cantidad}</output>
            <button type="button" aria-label="Agregar uno" disabled={cantidad >= 50} onClick={() => setCantidad(cantidad + 1)} className="size-12 rounded-full bg-lila-claro text-2xl disabled:opacity-40">+</button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 font-medium">Nombre<input required name="nombre" autoComplete="name" maxLength={80} className="campo" /></label>
          <label className="grid gap-1 font-medium">Ciudad<input required name="ciudad" autoComplete="address-level2" maxLength={80} className="campo" /></label>
        </div>

        <dl className="grid grid-cols-[1fr_auto] gap-y-2 rounded-2xl bg-lila-claro p-5">
          {incluidas > 0 && (<><dt>{plural(incluidas, "impresión incluida", "impresiones incluidas")} en {plan?.nombre}</dt><dd className="text-right">{pesos(0)}</dd></>)}
          {cantidad > incluidas && (<><dt>{cantidad - incluidas} × costo fijo de {pesos(config.precioImpresion)}</dt><dd className="text-right">{pesos(total)}</dd></>)}
          <dt className="text-xl font-bold">Total</dt><dd className="text-right text-xl font-bold">{pesos(total)}</dd>
        </dl>

        {total > 0 && <PagoDemo />}
        <button className="boton boton-lleno text-lg" disabled={enviando}>
          {enviando ? "Enviando tu pedido…" : total > 0 ? `Pagar ${pesos(total)} y pedir` : "Confirmar pedido"}
        </button>
      </form>
    </Dialogo>
  );
}
