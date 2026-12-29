"use client";
import { useActionState } from "react";
import type { SiteConfig } from "@/lib/config";
import { entrar, guardar } from "./actions";

export function EntrarForm() {
  const [estado, accion, pendiente] = useActionState(entrar, null);
  return (
    <form action={accion} className="grid gap-4">
      <label className="grid gap-1 font-medium">
        Contraseña
        <input name="contrasena" type="password" required autoFocus autoComplete="current-password" aria-invalid={Boolean(estado?.error)} className="campo" />
      </label>
      {estado?.error && <p role="alert" className="font-medium text-error">{estado.error}</p>}
      <button className="boton boton-lleno" disabled={pendiente}>{pendiente ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}

export function ConfigForm({ config }: { config: SiteConfig }) {
  const [estado, accion, pendiente] = useActionState(guardar, null);

  const campo = (nombre: string, etiqueta: string, inicial: string | number, extra: { ayuda?: string; tipo?: string; placeholder?: string } = {}) => {
    const error = estado?.errores?.[nombre];
    return (
      <label className="grid content-start gap-1 font-medium">
        {etiqueta}
        <input
          key={estado?.valores?.[nombre] ?? String(inicial)}
          name={nombre}
          type="text"
          inputMode={extra.tipo === "numero" ? "numeric" : extra.tipo === "url" ? "url" : undefined}
          defaultValue={estado?.valores?.[nombre] ?? String(inicial)}
          placeholder={extra.placeholder}
          aria-invalid={Boolean(error)}
          className="campo"
        />
        {error ? <span className="text-sm text-error">{error}</span> : extra.ayuda && <span className="text-sm font-normal text-tinta">{extra.ayuda}</span>}
      </label>
    );
  };

  return (
    <form action={accion} className="grid gap-6">
      <section className="grid gap-5 rounded-[28px] bg-white p-6 sm:p-8">
        <h2 className="text-2xl">Redes y contacto</h2>
        {campo("instagram", "Instagram", config.instagram, { tipo: "url", placeholder: "https://www.instagram.com/tu_cuenta" })}
        {campo("facebook", "Facebook", config.facebook, { tipo: "url", placeholder: "https://www.facebook.com/tu_pagina" })}
        {campo("tiktok", "TikTok", config.tiktok, { tipo: "url", ayuda: "Opcional. Si una red queda vacía, no aparece en el sitio." })}
        {campo("whatsappNumero", "Número de WhatsApp", config.whatsappNumero, { tipo: "numero", placeholder: "573001234567", ayuda: "Con indicativo del país. Vacío, WhatsApp abre sin un contacto elegido." })}
        {campo("whatsappMensaje", "Mensaje inicial de WhatsApp", config.whatsappMensaje)}
      </section>

      <section className="grid gap-5 rounded-[28px] bg-white p-6 sm:p-8">
        <h2 className="text-2xl">Encuesta</h2>
        {campo("encuestaUrl", "Enlace de Google Forms", config.encuestaUrl, { tipo: "url" })}
      </section>

      <section className="grid gap-5 rounded-[28px] bg-white p-6 sm:p-8">
        <h2 className="text-2xl">Precios</h2>
        {campo("precioImpresion", "Costo fijo por producto (COP)", config.precioImpresion, { tipo: "numero", ayuda: "Lo que paga quien no tiene membresía o ya usó sus impresiones." })}
        {config.planes.map((p) => (
          <fieldset key={p.id} className="grid gap-4 rounded-2xl bg-lila-claro p-5 sm:grid-cols-3">
            <legend className="sr-only">Membresía {p.nombre}</legend>
            {campo(`${p.id}.nombre`, "Membresía", p.nombre)}
            {campo(`${p.id}.precio`, "Precio al mes (COP)", p.precio, { tipo: "numero" })}
            {campo(`${p.id}.impresiones`, "Impresiones al mes", p.impresiones, { tipo: "numero" })}
          </fieldset>
        ))}
      </section>

      <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-noche p-4 pl-6 text-white shadow-xl">
        <p role="status" className="font-medium">{pendiente ? "Guardando…" : (estado?.mensaje ?? "Los cambios se publican al guardar.")}</p>
        <button className="boton bg-sol text-noche hover:bg-white" disabled={pendiente}>Guardar cambios</button>
      </div>
    </form>
  );
}
