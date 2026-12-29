import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { ENCUESTA_INICIAL, validarEncuesta, type Encuesta, type Envio, type Respuesta } from "./encuesta";
import { almacen, CARPETA_LOCAL, supabase } from "./settings";

const ARCHIVO_ENCUESTA = path.join(CARPETA_LOCAL, "encuesta.json");
/** Un envío por línea. */
const ARCHIVO_RESPUESTAS = path.join(CARPETA_LOCAL, "respuestas.jsonl");

export const ETIQUETA_ENCUESTA = "encuesta";

async function leerArchivo(archivo: string) {
  try {
    return await readFile(archivo, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return null;
  }
}

function normalizar(datos: unknown): Encuesta {
  const r = validarEncuesta(datos);
  if (r.ok) return r.encuesta;
  console.error("Encuesta guardada inválida; se usa la inicial:", r.errores);
  return ENCUESTA_INICIAL;
}

export async function leerEncuesta(): Promise<Encuesta> {
  const db = supabase();
  if (db) {
    const { data, error } = await db.from("survey").select("data").eq("id", 1).maybeSingle();
    if (error) throw new Error(`No se pudo leer la encuesta de Supabase: ${error.message}`);
    return data ? normalizar(data.data) : ENCUESTA_INICIAL;
  }
  const guardada = almacen() === "local" ? await leerArchivo(ARCHIVO_ENCUESTA) : null;
  return guardada ? normalizar(JSON.parse(guardada)) : ENCUESTA_INICIAL;
}

/** Mismo criterio que `leerConfigPublica`. */
export async function leerEncuestaPublica(): Promise<Encuesta> {
  "use cache";
  cacheTag(ETIQUETA_ENCUESTA);
  cacheLife({ stale: 60, revalidate: 300 });
  try {
    return await leerEncuesta();
  } catch (e) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.error(e);
    return ENCUESTA_INICIAL;
  }
}

async function prepararCarpeta() {
  if (almacen() === "ninguno") throw new Error("Supabase no está configurado en Vercel.");
  await mkdir(CARPETA_LOCAL, { recursive: true });
}

export async function guardarEncuesta(encuesta: Encuesta) {
  const db = supabase();
  if (db) {
    const { error } = await db.from("survey").upsert({ id: 1, data: encuesta, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return;
  }
  await prepararCarpeta();
  await writeFile(ARCHIVO_ENCUESTA, JSON.stringify(encuesta, null, 2));
}

export async function guardarEnvio(respuestas: Respuesta[]) {
  const db = supabase();
  if (db) {
    const { error } = await db.from("survey_responses").insert({ answers: respuestas });
    if (error) throw new Error(error.message);
    return;
  }
  await prepararCarpeta();
  const envio: Envio = { fecha: new Date().toISOString(), respuestas };
  await appendFile(ARCHIVO_RESPUESTAS, JSON.stringify(envio) + "\n");
}

/** Todos los envíos, del más reciente al más antiguo. */
export async function leerEnvios(): Promise<Envio[]> {
  const db = supabase();
  if (!db) {
    const texto = almacen() === "local" ? await leerArchivo(ARCHIVO_RESPUESTAS) : null;
    return (texto ?? "").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Envio).reverse();
  }
  const envios: Envio[] = [];
  const PAGINA = 1000; // máximo por consulta en Supabase
  for (;;) {
    const { data, error } = await db
      .from("survey_responses")
      .select("created_at, answers")
      .order("id", { ascending: false })
      .range(envios.length, envios.length + PAGINA - 1);
    if (error) throw new Error(`No se pudieron leer las respuestas de Supabase: ${error.message}`);
    envios.push(...data.map((f) => ({ fecha: f.created_at as string, respuestas: f.answers as Respuesta[] })));
    if (data.length < PAGINA) return envios;
  }
}
