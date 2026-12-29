"use server";
import { validarRespuestas } from "@/lib/encuesta";
import { guardarEnvio, leerEncuestaPublica } from "@/lib/encuesta-datos";

export type EstadoEncuesta = { ok: boolean; mensaje?: string; errores?: Record<string, string> } | null;

export async function enviarEncuesta(_: EstadoEncuesta, form: FormData): Promise<EstadoEncuesta> {
  // Campo oculto que solo llenan los bots.
  if (form.get("sitio-web")) return { ok: true };
  try {
    const { preguntas } = await leerEncuestaPublica();
    const r = validarRespuestas(preguntas, (id) => form.getAll(`p-${id}`));
    if (!r.ok) {
      return { ok: false, errores: r.errores, mensaje: "Revisa las preguntas marcadas. Si no ves ninguna, recarga la página: la encuesta cambió." };
    }
    await guardarEnvio(r.respuestas);
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, mensaje: "No pudimos guardar tus respuestas. Inténtalo de nuevo en un momento." };
  }
}
