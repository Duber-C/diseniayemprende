import Image from "next/image";
import Link from "next/link";
import type { SiteConfig } from "@/lib/config";
import { RedesIconos } from "./redes";

export function Pie({ config }: { config: SiteConfig }) {
  return (
    <footer className="bg-noche text-white">
      <div className="contenedor flex flex-wrap items-start justify-between gap-x-12 gap-y-8 py-12">
        <div>
          <Image src="/logo-claro.svg" alt="Diseña y Emprende" width={170} height={52} unoptimized />
          <p className="mt-4 text-lila">Hacemos realidad tus ideas</p>
        </div>
        <nav aria-label="Pie de página" className="grid grid-cols-2 gap-x-10 gap-y-1">
          {[
            ["/disenar", "Diseñar"],
            ["/#productos", "Productos"],
            ["/#membresias", "Membresías"],
            ["/mi-cuenta", "Mi cuenta"],
          ].map(([href, t]) => (
            <Link key={href} href={href} className="py-2 hover:underline">{t}</Link>
          ))}
          <a href={config.encuestaUrl} target="_blank" rel="noopener noreferrer" className="py-2 hover:underline">
            Encuesta
          </a>
        </nav>
        <RedesIconos config={config} />
      </div>
      <div className="contenedor flex flex-wrap justify-between gap-2 border-t border-white/15 py-5 text-sm text-lila">
        <p>© 2026 Diseña y Emprende</p>
        <p>Sitio de demostración: los pagos y pedidos son simulados.</p>
      </div>
    </footer>
  );
}
