import type { Metadata } from "next";
import { Cuenta } from "@/components/cuenta";

export const metadata: Metadata = { title: "Mi cuenta" };

export default function MiCuentaPage() {
  return (
    <main>
      <Cuenta />
    </main>
  );
}
