"use client";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { enviarEncuesta } from "@/app/(sitio)/encuesta/actions";
import { conOpciones, MAX_PARRAFO, MAX_TEXTO, type Encuesta, type Pregunta } from "@/lib/encuesta";

export function FormularioEncuesta({ encuesta }: { encuesta: Encuesta }) {
  const [estado, accion, pendiente] = useActionState(enviarEncuesta, null);
  const formulario = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado?.ok) window.scrollTo({ top: 0 });
    else if (estado?.errores) formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [estado]);

  if (estado?.ok) {
    return (
      <div className="contenedor grid min-h-[70vh] content-center justify-items-start gap-6 py-16" role="status">
        <h1 className="text-5xl sm:text-7xl">¡Gracias por responder!</h1>
        <p className="max-w-[50ch] text-xl text-tinta">Tus respuestas nos ayudan a crear una membresía a tu medida.</p>
        <Link href="/disenar" className="boton boton-lleno text-lg">Empezar a diseñar</Link>
      </div>
    );
  }

  // Con onSubmit, y no con action, React no borra lo escrito cuando hay errores.
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pendiente) return;
    const datos = new FormData(e.currentTarget);
    startTransition(() => accion(datos));
  }

  return (
    <div className="contenedor grid max-w-3xl gap-8 py-10 lg:py-16">
      <div className="grid gap-5">
        <h1 className="text-4xl sm:text-6xl">{encuesta.titulo}</h1>
        {encuesta.descripcion && <p className="whitespace-pre-line text-lg text-tinta">{encuesta.descripcion}</p>}
      </div>
      <form ref={formulario} onSubmit={enviar} className="grid gap-5">
        {encuesta.preguntas.map((p) => (
          <CampoPregunta key={p.id} pregunta={p} error={estado?.errores?.[p.id]} />
        ))}
        <div className="hidden" aria-hidden="true">
          <label>No llenes este campo<input name="sitio-web" tabIndex={-1} autoComplete="off" /></label>
        </div>
        {estado?.mensaje && <p role="alert" className="font-medium text-error">{estado.mensaje}</p>}
        <button className="boton boton-lleno justify-self-start text-lg" disabled={pendiente}>
          {pendiente ? "Enviando…" : "Enviar respuestas"}
        </button>
      </form>
    </div>
  );
}

function CampoPregunta({ pregunta: p, error }: { pregunta: Pregunta; error?: string }) {
  const nombre = `p-${p.id}`;
  const idError = `${nombre}-error`;
  const comunes = { name: nombre, "aria-invalid": Boolean(error), "aria-describedby": error ? idError : undefined };
  const etiqueta = (
    <>
      {p.texto}
      {!p.obligatoria && <span className="font-normal text-tinta"> (opcional)</span>}
    </>
  );
  const mensaje = error && <p id={idError} className="mt-3 font-medium text-error">{error}</p>;

  if (conOpciones(p.tipo)) {
    return (
      <fieldset className="min-w-0 rounded-[28px] bg-white p-6 sm:p-8">
        <legend className="float-left mb-4 w-full text-lg font-semibold">{etiqueta}</legend>
        <div className="clear-both grid gap-2">
          {p.opciones.map((o) => (
            <label key={o} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] border-linea px-4 py-3 hover:bg-lila-claro has-checked:border-violeta has-checked:bg-lila-claro">
              <input
                {...comunes}
                type={p.tipo === "opcion" ? "radio" : "checkbox"}
                value={o}
                required={p.tipo === "opcion" && p.obligatoria}
                className="size-5 shrink-0 accent-violeta"
              />
              {o}
            </label>
          ))}
        </div>
        {mensaje}
      </fieldset>
    );
  }

  return (
    <div className="rounded-[28px] bg-white p-6 sm:p-8">
      <label className="grid gap-3 text-lg font-semibold">
        <span>{etiqueta}</span>
        {p.tipo === "parrafo" ? (
          <textarea {...comunes} required={p.obligatoria} maxLength={MAX_PARRAFO} rows={4} className="campo font-normal" />
        ) : (
          <input
            {...comunes}
            type={p.tipo === "correo" ? "email" : "text"}
            autoComplete={p.tipo === "correo" ? "email" : p.id === "nombre" ? "name" : undefined}
            required={p.obligatoria}
            maxLength={MAX_TEXTO}
            className="campo font-normal"
          />
        )}
      </label>
      {mensaje}
    </div>
  );
}
