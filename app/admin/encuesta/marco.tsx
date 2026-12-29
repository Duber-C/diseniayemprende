import Link from "next/link";
import { AvisoAlmacen } from "../avisos";

const PESTANAS = [
  ["/admin/encuesta", "Preguntas"],
  ["/admin/encuesta/respuestas", "Respuestas"],
];

export function MarcoEncuesta({ actual, ancho, children }: { actual: string; ancho: string; children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-lila-claro">
      <div className={`mx-auto grid grid-cols-1 gap-6 px-4 py-8 sm:py-12 ${ancho}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl sm:text-5xl">Encuesta</h1>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin" className="boton hover:bg-lila">Configuración</Link>
            <Link href="/encuesta" className="boton boton-borde">Ver la encuesta</Link>
          </div>
        </div>
        <nav aria-label="Secciones de la encuesta" className="flex gap-1 justify-self-start rounded-full bg-lila p-1">
          {PESTANAS.map(([href, t]) => (
            <Link key={href} href={href} aria-current={href === actual ? "page" : undefined} className="grid min-h-11 place-items-center rounded-full px-5 font-semibold aria-[current=page]:bg-white">
              {t}
            </Link>
          ))}
        </nav>
        <AvisoAlmacen />
        {children}
      </div>
    </main>
  );
}
