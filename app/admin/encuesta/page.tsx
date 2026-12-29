import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { leerEncuesta } from "@/lib/encuesta-datos";
import { esAdmin } from "@/lib/session";
import { ErrorSupabase } from "../avisos";
import { EditorEncuesta } from "./editor";
import { MarcoEncuesta } from "./marco";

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

  const r = await leerEncuesta().then(
    (encuesta) => ({ encuesta, error: null }),
    (e: unknown) => ({ encuesta: null, error: e instanceof Error ? e.message : String(e) }),
  );
  return (
    <MarcoEncuesta actual="/admin/encuesta" ancho="max-w-3xl">
      {r.encuesta ? <EditorEncuesta encuesta={r.encuesta} /> : <ErrorSupabase error={r.error} />}
    </MarcoEncuesta>
  );
}
