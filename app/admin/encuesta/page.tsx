import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { leerEncuesta, leerEnvios } from "@/lib/encuesta-datos";
import { esAdmin } from "@/lib/session";
import { AvisoAlmacen, ErrorSupabase } from "../avisos";
import { EditorEncuesta } from "./editor";
import { Resultados } from "./resultados";

export const metadata: Metadata = { title: "Administrar encuesta", robots: { index: false, follow: false } };

export default function AdminEncuestaPage() {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-lila-claro" />}>
      <AdminEncuesta />
    </Suspense>
  );
}

async function AdminEncuesta() {
  await connection();
  if (!(await esAdmin())) redirect("/admin");

  const r = await Promise.all([leerEncuesta(), leerEnvios()]).then(
    ([encuesta, envios]) => ({ encuesta, envios, error: null }),
    (e: unknown) => ({ encuesta: null, envios: null, error: e instanceof Error ? e.message : String(e) }),
  );
  return (
    <main className="min-h-dvh bg-lila-claro">
      <div className="mx-auto grid max-w-3xl gap-6 px-4 py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl sm:text-5xl">Encuesta</h1>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin" className="boton hover:bg-lila">Configuración</Link>
            <Link href="/encuesta" className="boton boton-borde">Ver la encuesta</Link>
          </div>
        </div>
        <AvisoAlmacen />
        {r.encuesta ? (
          <>
            <details className="group">
              <summary className="rounded-[28px] bg-lila px-6 py-5 font-titulo text-2xl font-bold sm:px-8">Respuestas ({r.envios.length})</summary>
              <div className="mt-4"><Resultados encuesta={r.encuesta} envios={r.envios} /></div>
            </details>
            <EditorEncuesta encuesta={r.encuesta} />
          </>
        ) : (
          <ErrorSupabase error={r.error} />
        )}
      </div>
    </main>
  );
}
