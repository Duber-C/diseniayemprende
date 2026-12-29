import Link from "next/link";
import { pesos, plural, type SiteConfig } from "@/lib/config";

export function Planes({ config }: { config: SiteConfig }) {
  return (
    <section id="membresias" className="contenedor py-16 lg:py-24">
      <h2 className="max-w-[16ch] text-4xl sm:text-6xl">Una membresía para diseñar todo el mes</h2>
      <p className="mt-5 max-w-[62ch] text-lg text-tinta">
        Diseña sin límite y recibe impresiones incluidas cada mes. Una impresión es un producto personalizado con tu diseño.
      </p>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {config.planes.map((p, i) => {
          const medio = i === 1;
          return (
            <article key={p.id} className={`grid content-between gap-8 rounded-[32px] p-7 sm:p-8 ${medio ? "bg-noche text-white" : "bg-lila-claro"}`}>
              <div>
                <h3 className="text-3xl">{p.nombre}</h3>
                <p className="mt-6 flex items-baseline gap-3">
                  <span className={`font-titulo text-7xl font-extrabold leading-none ${medio ? "text-sol" : "text-violeta"}`}>{p.impresiones}</span>
                  <span className="text-xl font-medium leading-tight">{p.impresiones === 1 ? "impresión" : "impresiones"}<br />al mes</span>
                </p>
                <ul className={`mt-6 grid gap-2 ${medio ? "text-lila" : "text-tinta"}`}>
                  <li>Diseños ilimitados</li>
                  <li>Todos los productos y colores</li>
                  <li>Impresión adicional a {pesos(config.precioImpresion)}</li>
                </ul>
              </div>
              <div>
                <p className="mb-4">
                  <span className="text-3xl font-bold">{pesos(p.precio)}</span> al mes
                </p>
                <Link href={`/suscribirse?plan=${p.id}`} className={`boton w-full ${medio ? "bg-sol text-noche hover:bg-white" : "boton-lleno"}`}>
                  Elegir {p.nombre}
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-6 rounded-[32px] border-2 border-lila p-7 sm:p-8">
        <div>
          <h3 className="text-2xl">Sin membresía: tu primer diseño es gratis</h3>
          <p className="mt-2 max-w-[60ch] text-tinta">
            Créalo, mira el resultado y pide solo lo que quieras. Mandarlo a hacer tiene un costo fijo de{" "}
            <strong className="text-noche">{pesos(config.precioImpresion)}</strong> por producto, sea cual sea.
          </p>
        </div>
        <Link href="/disenar" className="boton boton-borde">Hacer mi diseño gratis</Link>
      </div>
      <p className="mt-4 text-sm text-tinta">
        Precios en pesos colombianos. La membresía {config.planes[0].nombre} incluye {plural(config.planes[0].impresiones, "impresión", "impresiones")} y se
        renueva cada mes.
      </p>
    </section>
  );
}
