"use server";
import { updateTag } from "next/cache";
import { validarEncuesta, type Encuesta } from "@/lib/encuesta";
import { ETIQUETA_ENCUESTA, guardarEncuesta } from "@/lib/encuesta-datos";
import { esAdmin } from "@/lib/session";

export type EstadoEditor = { ok: boolean; mensaje: string; errores?: Record<string, string> } | null;

export async function guardarPreguntas(_: EstadoEditor, entrada: Encuesta): Promise<EstadoEditor> {
  if (!(await esAdmin())) return { ok: false, mensaje: "Tu sesión terminó. Entra de nuevo en otra pestaña y vuelve a guardar aquí." };
  const r = validarEncuesta(entrada);
  if (!r.ok) return { ok: false, mensaje: r.errores.preguntas ?? "Revisa los campos marcados. No se guardó nada.", errores: r.errores };
  try {
    await guardarEncuesta(r.encuesta);
  } catch (e) {
    console.error(e);
    return { ok: false, mensaje: `No se pudo guardar: ${e instanceof Error ? e.message : "error desconocido"}` };
  }
  updateTag(ETIQUETA_ENCUESTA);
  return { ok: true, mensaje: "Encuesta guardada. Ya se ve en el sitio." };
}
