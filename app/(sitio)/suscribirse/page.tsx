import type { Metadata } from "next";
import { Suspense } from "react";
import { Suscripcion } from "@/components/suscripcion";

export const metadata: Metadata = { title: "Activar membresía" };

export default function SuscribirsePage() {
  return (
    <main className="min-h-[80vh] bg-lila-claro">
      <Suspense>
        <Suscripcion />
      </Suspense>
    </main>
  );
}
