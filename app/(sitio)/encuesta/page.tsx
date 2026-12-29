import type { Metadata } from "next";
import { FormularioEncuesta } from "@/components/formulario-encuesta";
import { leerEncuestaPublica } from "@/lib/encuesta-datos";

export const metadata: Metadata = { title: "Encuesta" };

export default async function EncuestaPage() {
  const encuesta = await leerEncuestaPublica();
  return (
    <main className="min-h-[80vh] bg-lila-claro">
      <FormularioEncuesta encuesta={encuesta} />
    </main>
  );
}
