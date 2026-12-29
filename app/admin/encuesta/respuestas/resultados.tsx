import { plural } from "@/lib/config";
import { conOpciones, contar, type Encuesta, type Envio } from "@/lib/encuesta";
import { Barra, MasElegidas, PorDia } from "./graficos";

const RECIENTES = 100;
const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" });

export function Resultados({ encuesta, envios, ahora }: { encuesta: Encuesta; envios: Envio[]; ahora: Date }) {
  if (!envios.length) {
    return <p className="rounded-[28px] bg-white p-6 text-lg text-tinta sm:p-8">Aún no hay respuestas. Aparecerán aquí cuando alguien complete la encuesta.</p>;
  }
  const semana = envios.filter((e) => ahora.getTime() - new Date(e.fecha).getTime() < 7 * 86_400_000).length;
  return (
    <div className="grid grid-cols-1 gap-6">
      <dl className="grid gap-4 sm:grid-cols-3">
        {[
          ["Respuestas en total", String(envios.length)],
          ["En los últimos 7 días", String(semana)],
          ["Última respuesta", fecha.format(new Date(envios[0].fecha))],
        ].map(([t, v], i) => (
          <div key={t} className="flex flex-col justify-between gap-2 rounded-[28px] bg-white p-6">
            <dt className="text-tinta">{t}</dt>
            <dd className={i < 2 ? "text-5xl font-semibold" : "text-xl font-semibold"}>{v}</dd>
          </div>
        ))}
      </dl>

      <PorDia envios={envios} ahora={ahora} />
      <MasElegidas encuesta={encuesta} envios={envios} />

      <h2 className="mt-4 text-3xl">Detalle por pregunta</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {encuesta.preguntas.filter((p) => conOpciones(p.tipo)).map((p) => {
          const { total, opciones } = contar(p, envios);
          return (
            <section key={p.id} className="min-w-0 rounded-[28px] bg-white p-6 sm:p-8">
              <h3 className="text-xl">{p.texto}</h3>
              <p className="mt-2 text-sm text-tinta">{plural(total, "respuesta", "respuestas")}</p>
              <ul className="mt-4 grid gap-4">
                {opciones.map((o) => (
                  <li key={o.texto}>
                    <p className="flex justify-between gap-4">
                      <span className="min-w-0 break-words">{o.texto}</span>
                      <span className="shrink-0 font-semibold">{o.n} ({o.porcentaje} %)</span>
                    </p>
                    <Barra porcentaje={o.porcentaje} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="rounded-[28px] bg-white p-6 sm:p-8">
        <h2 className="text-2xl">Respuestas de cada persona</h2>
        {envios.length > RECIENTES && <p className="mt-2 text-sm text-tinta">Se muestran las {RECIENTES} más recientes. Todas están en Supabase.</p>}
        <div className="mt-4 divide-y divide-linea">
          {envios.slice(0, RECIENTES).map((envio, i) => (
            <details key={i} className="py-3">
              <summary className="break-words py-1 font-medium">
                {envio.respuestas.find((r) => r.tipo === "texto")?.valores[0] ?? "Sin nombre"}
                <span className="font-normal text-tinta">, {fecha.format(new Date(envio.fecha))}</span>
              </summary>
              <dl className="mt-3 grid gap-3">
                {envio.respuestas.map((r) => (
                  <div key={r.id}>
                    <dt className="text-sm text-tinta">{r.pregunta}</dt>
                    <dd className="whitespace-pre-line break-words">{r.valores.join("\n")}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
