import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { esAdmin, hayContrasena } from "@/lib/session";
import { almacen, leerConfig } from "@/lib/settings";
import { Suspense } from "react";
import { salir } from "./actions";
import { ConfigForm, EntrarForm } from "./forms";

export const metadata: Metadata = { title: "Administración", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-lila" />}>
      <Admin />
    </Suspense>
  );
}

async function Admin() {
  await connection();
  if (!(await esAdmin())) {
    return (
      <main className="grid min-h-dvh place-items-center bg-lila p-4">
        <div className="grid w-full max-w-md gap-6 rounded-[32px] bg-white p-7 sm:p-10">
          <Image src="/logo.svg" alt="Diseña y Emprende" width={150} height={46} unoptimized />
          <h1 className="text-4xl">Administración</h1>
          {hayContrasena() ? (
            <EntrarForm />
          ) : (
            <p className="text-lg text-tinta">
              Falta la contraseña. Crea la variable <code className="font-bold">ADMIN_PASSWORD</code> en Vercel (Settings, Environment Variables) y vuelve a desplegar.
            </p>
          )}
        </div>
      </main>
    );
  }

  const r = await leerConfig().then(
    (config) => ({ config, error: null }),
    (e: unknown) => ({ config: null, error: e instanceof Error ? e.message : String(e) }),
  );
  const donde = almacen();
  return (
    <main className="min-h-dvh bg-lila-claro">
      <div className="mx-auto grid max-w-3xl gap-6 px-4 py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl sm:text-5xl">Configuración</h1>
          <div className="flex gap-2">
            <Link href="/" className="boton boton-borde">Ver el sitio</Link>
            <form action={salir}><button className="boton hover:bg-lila">Salir</button></form>
          </div>
        </div>
        {donde !== "supabase" && (
          <p className="rounded-2xl bg-sol px-5 py-4 font-medium">
            {donde === "local"
              ? "Supabase no está conectado: los cambios se guardan en un archivo de este computador."
              : "Supabase no está conectado: los cambios no se podrán guardar. Agrega SUPABASE_URL y SUPABASE_SECRET_KEY en Vercel."}
          </p>
        )}
        {r.config ? (
          <ConfigForm config={r.config} />
        ) : (
          <div role="alert" className="rounded-[28px] bg-white p-7">
            <h2 className="text-2xl">No se pudo leer Supabase</h2>
            <p className="mt-3 text-tinta">
              Revisa que ejecutaste la migración de <code>supabase/migrations</code> y que las variables son correctas.
            </p>
            <p className="mt-3 break-words text-sm">{r.error}</p>
          </div>
        )}
      </div>
    </main>
  );
}
