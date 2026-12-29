import { plural } from "@/lib/config";
import { conOpciones, contar, type Encuesta, type Envio } from "@/lib/encuesta";

const ZONA = "America/Bogota";
const DIA_MS = 86_400_000;
const claveDia = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" });
const diaCorto = new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, day: "numeric", month: "short" });

/** Barra horizontal: base recta y punta redondeada. */
export function Barra({ porcentaje }: { porcentaje: number }) {
  return (
    <div aria-hidden="true" className="mt-1.5 h-3 rounded-r-[4px] bg-lila-claro">
      <div className="h-full rounded-r-[4px] bg-violeta" style={{ width: `${porcentaje}%` }} />
    </div>
  );
}

export function PorDia({ envios, ahora }: { envios: Envio[]; ahora: Date }) {
  const conteo = new Map<string, number>();
  for (const e of envios) {
    const k = claveDia.format(new Date(e.fecha));
    conteo.set(k, (conteo.get(k) ?? 0) + 1);
  }
  const primera = new Date(envios[envios.length - 1].fecha).getTime();
  const cuantos = ahora.getTime() - primera < 13 * DIA_MS ? 14 : 30;
  const dias = Array.from({ length: cuantos }, (_, i) => {
    const d = new Date(ahora.getTime() - (cuantos - 1 - i) * DIA_MS); // Colombia no cambia de hora
    return { nombre: diaCorto.format(d), n: conteo.get(claveDia.format(d)) ?? 0 };
  });

  // Marcas enteras y redondas: 1, 2, 5, 10, 20, 50…
  const maximo = Math.max(1, ...dias.map((d) => d.n));
  let paso = 1;
  for (let i = 0; maximo / paso > 4; i++) paso = [1, 2, 5][i % 3] * 10 ** Math.floor(i / 3);
  const techo = Math.ceil(maximo / paso) * paso;
  const marcas = Array.from({ length: techo / paso + 1 }, (_, i) => i * paso);
  const cadaCuanto = cuantos === 14 ? 3 : 7;

  return (
    <section aria-labelledby="por-dia" className="min-w-0 rounded-[28px] bg-white p-6 sm:p-8">
      <h2 id="por-dia" className="text-2xl">Respuestas por día</h2>
      <p className="mt-2 text-sm text-tinta">Últimos {cuantos} días</p>
      <div className="relative ml-8 mt-8 h-52">
        {marcas.map((m) => (
          <div key={m} aria-hidden="true" className="absolute inset-x-0 border-t border-lila" style={{ bottom: `${(m / techo) * 100}%` }}>
            <span className="absolute right-full mr-2 -translate-y-1/2 text-sm tabular-nums text-tinta">{m}</span>
          </div>
        ))}
        <ul className="absolute inset-0 flex">
          {dias.map((d, i) => (
            <li
              key={d.nombre}
              tabIndex={0}
              aria-label={`${d.nombre}: ${plural(d.n, "respuesta", "respuestas")}`}
              className="group relative flex flex-1 items-end justify-center px-px hover:bg-lila-claro/70 focus-visible:outline-offset-0"
            >
              <span className="block w-full max-w-6 rounded-t-[4px] bg-violeta group-hover:bg-violeta-oscuro" style={{ height: `${(d.n / techo) * 100}%` }} />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-xl bg-noche px-3 py-2 text-sm text-white group-hover:block group-focus:block ${
                  i < cuantos / 3 ? "left-0" : i >= (cuantos * 2) / 3 ? "right-0" : "left-1/2 -translate-x-1/2"
                }`}
              >
                <strong>{d.n}</strong> {d.nombre}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="ml-8 mt-2 flex h-5 text-sm text-tinta">
        {dias.map((d, i) => {
          const desdeHoy = cuantos - 1 - i;
          return (
            <span key={d.nombre} className="relative flex-1">
              {desdeHoy % cadaCuanto === 0 && (
                <span className={`absolute whitespace-nowrap ${desdeHoy === 0 ? "right-0" : "left-1/2 -translate-x-1/2"}`}>{desdeHoy === 0 ? "Hoy" : d.nombre}</span>
              )}
            </span>
          );
        })}
      </div>
      <details className="mt-5">
        <summary className="py-1 font-medium text-violeta-oscuro">Ver en tabla</summary>
        <table className="mt-2 w-full max-w-xs text-left">
          <thead><tr><th className="py-1">Día</th><th className="py-1 text-right">Respuestas</th></tr></thead>
          <tbody>
            {dias.filter((d) => d.n).reverse().map((d) => (
              <tr key={d.nombre} className="border-t border-linea"><td className="py-1">{d.nombre}</td><td className="py-1 text-right tabular-nums">{d.n}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-sm text-tinta">Solo aparecen los días con respuestas.</p>
      </details>
    </section>
  );
}

export function MasElegidas({ encuesta, envios }: { encuesta: Encuesta; envios: Envio[] }) {
  const filas = encuesta.preguntas.filter((p) => conOpciones(p.tipo)).flatMap((p) => {
    const { opciones } = contar(p, envios);
    const n = Math.max(0, ...opciones.map((o) => o.n));
    if (!n) return [];
    const ganadoras = opciones.filter((o) => o.n === n);
    return [{ p, ganadoras, porcentaje: ganadoras[0].porcentaje }];
  });
  if (!filas.length) return null;
  return (
    <section aria-labelledby="mas-elegidas" className="min-w-0 rounded-[28px] bg-white p-6 sm:p-8">
      <h2 id="mas-elegidas" className="text-2xl">Lo más elegido en cada pregunta</h2>
      <p className="mt-2 text-sm text-tinta">Porcentaje de quienes respondieron la pregunta</p>
      <ul className="mt-5 grid gap-x-10 gap-y-5 md:grid-cols-2">
        {filas.map(({ p, ganadoras, porcentaje }) => (
          <li key={p.id} className="flex min-w-0 flex-col">
            <p className="text-sm text-tinta">{p.texto}</p>
            <div className="mt-auto pt-1">
              <p className="flex items-end justify-between gap-4 font-semibold">
                <span className="min-w-0 break-words">{ganadoras.length > 2 ? `Empate entre ${ganadoras.length} opciones` : ganadoras.map((o) => o.texto).join(" / ")}</span>
                <span className="shrink-0">{porcentaje} %</span>
              </p>
              <Barra porcentaje={porcentaje} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
