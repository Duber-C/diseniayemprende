import type { Metadata } from "next";
import { Suspense } from "react";
import { Editor } from "@/components/editor";

export const metadata: Metadata = {
  title: "Diseñar",
  description: "Sube tu foto o SVG y mira cómo queda en el producto antes de mandarlo a imprimir.",
};

export default function DisenarPage() {
  return (
    <main className="bg-lila-claro">
      <Suspense fallback={<p className="contenedor min-h-[80vh] py-16 text-lg">Abriendo el editor…</p>}>
        <Editor />
      </Suspense>
    </main>
  );
}
