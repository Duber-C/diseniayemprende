import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_CONFIG, validarConfig, type SiteConfig } from "./config";

export const CARPETA_LOCAL = path.join(process.cwd(), ".data");
const ARCHIVO_LOCAL = path.join(CARPETA_LOCAL, "settings.json");

export function supabase() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const llave = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !llave) return null;
  return createClient(url, llave, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type Almacen = "supabase" | "local" | "ninguno";

/** Sin Supabase se guarda en un archivo, pero solo fuera de Vercel (allí el disco no persiste). */
export function almacen(): Almacen {
  if (supabase()) return "supabase";
  return process.env.VERCEL ? "ninguno" : "local";
}

function normalizar(datos: unknown): SiteConfig {
  const r = validarConfig({ ...DEFAULT_CONFIG, ...(datos as object) });
  if (r.ok) return r.config;
  console.error("Configuración guardada inválida; se usa la inicial:", r.errores);
  return DEFAULT_CONFIG;
}

export async function leerConfig(): Promise<SiteConfig> {
  const db = supabase();
  if (db) {
    const { data, error } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
    if (error) throw new Error(`No se pudo leer la configuración de Supabase: ${error.message}`);
    return normalizar(data?.data);
  }
  if (almacen() === "local") {
    try {
      return normalizar(JSON.parse(await readFile(ARCHIVO_LOCAL, "utf8")));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
  }
  return DEFAULT_CONFIG;
}

export const ETIQUETA_CONFIG = "config";

/**
 * Para las páginas públicas. Guardar en /admin la refresca al instante; los 5 minutos cubren
 * cambios hechos directamente en Supabase. En el build, si Supabase aún no está listo, usa los valores
 * iniciales; en producción lanza el error para que Next conserve la última página buena.
 */
export async function leerConfigPublica(): Promise<SiteConfig> {
  "use cache";
  cacheTag(ETIQUETA_CONFIG);
  cacheLife({ stale: 60, revalidate: 300 });
  try {
    return await leerConfig();
  } catch (e) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.error(e);
    return DEFAULT_CONFIG;
  }
}

export async function guardarConfig(config: SiteConfig) {
  const db = supabase();
  if (db) {
    const { error } = await db
      .from("site_settings")
      .upsert({ id: 1, data: config, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return;
  }
  if (almacen() === "ninguno") throw new Error("Supabase no está configurado en Vercel.");
  await mkdir(CARPETA_LOCAL, { recursive: true });
  await writeFile(ARCHIVO_LOCAL, JSON.stringify(config, null, 2));
}
