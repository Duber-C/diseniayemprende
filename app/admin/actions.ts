"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { PLAN_IDS, validarConfig } from "@/lib/config";
import { abrirSesion, cerrarSesion, contrasenaCorrecta, esAdmin } from "@/lib/session";
import { ETIQUETA_CONFIG, guardarConfig } from "@/lib/settings";

export type EstadoEntrar = { error: string } | null;
export type EstadoGuardar = { ok: boolean; mensaje: string; errores?: Record<string, string>; valores?: Record<string, string> } | null;

export async function entrar(_: EstadoEntrar, form: FormData): Promise<EstadoEntrar> {
  if (!contrasenaCorrecta(String(form.get("contrasena") ?? ""))) {
    await new Promise((r) => setTimeout(r, 1000)); // frena los intentos seguidos
    return { error: "La contraseña no es correcta." };
  }
  await abrirSesion();
  redirect("/admin");
}

export async function salir() {
  await cerrarSesion();
  redirect("/admin");
}

export async function guardar(_: EstadoGuardar, form: FormData): Promise<EstadoGuardar> {
  if (!(await esAdmin())) return { ok: false, mensaje: "Tu sesión terminó. Recarga la página y vuelve a entrar." };
  const valores = Object.fromEntries([...form].filter(([k, v]) => typeof v === "string" && !k.startsWith("$"))) as Record<string, string>;
  const r = validarConfig({
    ...valores,
    planes: PLAN_IDS.map((id) => ({
      id,
      nombre: valores[`${id}.nombre`],
      precio: valores[`${id}.precio`],
      impresiones: valores[`${id}.impresiones`],
    })),
  });
  if (!r.ok) return { ok: false, mensaje: "Revisa los campos marcados. No se guardó nada.", errores: r.errores, valores };
  try {
    await guardarConfig(r.config);
  } catch (e) {
    console.error(e);
    return { ok: false, mensaje: `No se pudo guardar: ${e instanceof Error ? e.message : "error desconocido"}`, valores };
  }
  updateTag(ETIQUETA_CONFIG);
  return { ok: true, mensaje: "Cambios guardados. Ya se ven en el sitio." };
}
