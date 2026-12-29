"use client";
import { startTransition, useActionState, useState } from "react";
import { conOpciones, TIPOS, type Encuesta, type Pregunta, type TipoPregunta } from "@/lib/encuesta";
import { guardarPreguntas } from "./actions";

export function EditorEncuesta({ encuesta }: { encuesta: Encuesta }) {
  const [e, setE] = useState(encuesta);
  const [sinGuardar, setSinGuardar] = useState(false);
  const [estado, accion, pendiente] = useActionState(guardarPreguntas, null);

  const cambiar = (parte: Partial<Encuesta>) => {
    setE((x) => ({ ...x, ...parte }));
    setSinGuardar(true);
  };
  const editar = (id: string, parte: Partial<Pregunta>) =>
    cambiar({ preguntas: e.preguntas.map((p) => (p.id === id ? { ...p, ...parte } : p)) });
  const mover = (i: number, paso: number) => {
    const preguntas = [...e.preguntas];
    [preguntas[i], preguntas[i + paso]] = [preguntas[i + paso], preguntas[i]];
    cambiar({ preguntas });
  };
  const quitar = (p: Pregunta) => {
    if (window.confirm(`¿Quitar la pregunta "${p.texto || "sin texto"}"? Las respuestas recibidas se conservan.`)) {
      cambiar({ preguntas: e.preguntas.filter((x) => x.id !== p.id) });
    }
  };
  const agregar = () =>
    cambiar({ preguntas: [...e.preguntas, { id: `p${Date.now().toString(36)}`, texto: "", tipo: "opcion", obligatoria: true, opciones: [] }] });

  function guardar(ev: React.FormEvent) {
    ev.preventDefault();
    if (pendiente) return;
    setSinGuardar(false);
    startTransition(() => accion(e));
  }

  const mensaje = pendiente
    ? "Guardando…"
    : sinGuardar && (estado?.ok ?? true)
      ? "Tienes cambios sin guardar."
      : (estado?.mensaje ?? "Los cambios se publican al guardar.");

  return (
    <form onSubmit={guardar} className="grid gap-6">
      <section className="grid gap-5 rounded-[28px] bg-white p-6 sm:p-8">
        <h2 className="text-2xl">Presentación</h2>
        <label className="grid gap-1 font-medium">
          Título
          <input value={e.titulo} onChange={(ev) => cambiar({ titulo: ev.target.value })} maxLength={150} aria-invalid={Boolean(estado?.errores?.titulo)} className="campo" />
          {estado?.errores?.titulo && <span className="text-sm text-error">{estado.errores.titulo}</span>}
        </label>
        <label className="grid gap-1 font-medium">
          Descripción
          <textarea value={e.descripcion} onChange={(ev) => cambiar({ descripcion: ev.target.value })} maxLength={1000} rows={5} className="campo" />
        </label>
      </section>

      <h2 className="text-2xl">Preguntas</h2>
      <ol className="grid gap-4">
        {e.preguntas.map((p, i) => {
          const error = estado?.errores?.[p.id];
          return (
            <li key={p.id} className="grid gap-4 rounded-[28px] bg-white p-6 sm:p-8">
              <label className="grid gap-1 font-medium">
                Pregunta
                <input value={p.texto} onChange={(ev) => editar(p.id, { texto: ev.target.value })} maxLength={300} aria-invalid={Boolean(error)} className="campo" />
              </label>
              <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <label className="grid grow gap-1 font-medium">
                  Tipo de respuesta
                  <select value={p.tipo} onChange={(ev) => editar(p.id, { tipo: ev.target.value as TipoPregunta })} className="campo">
                    {Object.entries(TIPOS).map(([id, t]) => <option key={id} value={id}>{t}</option>)}
                  </select>
                </label>
                <label className="flex min-h-12 cursor-pointer items-center gap-3 font-medium">
                  <input type="checkbox" checked={p.obligatoria} onChange={(ev) => editar(p.id, { obligatoria: ev.target.checked })} className="size-5 accent-violeta" />
                  Obligatoria
                </label>
              </div>
              {conOpciones(p.tipo) && (
                <label className="grid gap-1 font-medium">
                  Opciones, una por línea
                  <textarea
                    value={p.opciones.join("\n")}
                    onChange={(ev) => editar(p.id, { opciones: ev.target.value.split("\n") })}
                    rows={Math.max(4, p.opciones.length + 1)}
                    aria-invalid={Boolean(error)}
                    className="campo"
                  />
                </label>
              )}
              {error && <p className="text-sm font-medium text-error">{error}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir: ${p.texto}`} className="boton bg-lila-claro px-4 hover:bg-lila">Subir</button>
                <button type="button" onClick={() => mover(i, 1)} disabled={i === e.preguntas.length - 1} aria-label={`Bajar: ${p.texto}`} className="boton bg-lila-claro px-4 hover:bg-lila">Bajar</button>
                <button type="button" onClick={() => quitar(p)} aria-label={`Quitar: ${p.texto}`} className="boton ml-auto px-4 text-error hover:bg-lila-claro">Quitar</button>
              </div>
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={agregar} className="boton boton-borde justify-self-start">Agregar pregunta</button>

      <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-noche p-4 pl-6 text-white shadow-xl">
        <p role="status" className="font-medium">{mensaje}</p>
        <button className="boton bg-sol text-noche hover:bg-white" disabled={pendiente}>Guardar encuesta</button>
      </div>
    </form>
  );
}
