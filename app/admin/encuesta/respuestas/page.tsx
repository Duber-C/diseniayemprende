import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { leerEncuesta, leerEnvios } from "@/lib/encuesta-datos";
import { esAdmin } from "@/lib/session";
import { ErrorSupabase } from "../../avisos";
import { MarcoEncuesta } from "../marco";
import { Resultados } from "./resultados";

export const metadata: Metadata = { title: "Respuestas de la encuesta", robots: { index: false, follow: false } };

export default function RespuestasPage() {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-lila-claro" />}>
      <Respuestas />
    </Suspense>
  );
}

async function Respuestas() {
  await connection();
  if (!(await esAdmin())) redirect("/admin");

  const r = await Promise.all([leerEncuesta(), leerEnvios()]).then(
    ([encuesta, envios]) => ({ encuesta, envios, error: null }),
    (e: unknown) => ({ encuesta: null, envios: null, error: e instanceof Error ? e.message : String(e) }),
  );
  return (
    <MarcoEncuesta actual="/admin/encuesta/respuestas" ancho="max-w-5xl">
      {r.encuesta ? <Resultados encuesta={r.encuesta} envios={r.envios} ahora={new Date()} /> : <ErrorSupabase error={r.error} />}
    </MarcoEncuesta>
  );
}
