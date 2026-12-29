import { plural } from "@/lib/config";
import { conOpciones, type Encuesta, type Envio } from "@/lib/encuesta";

const RECIENTES = 100;
const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" });

export function Resultados({ encuesta, envios }: { encuesta: Encuesta; envios: Envio[] }) {
  if (!envios.length) {
    return <p className="rounded-[28px] bg-white p-6 text-lg text-tinta sm:p-8">Aún no hay respuestas. Aparecerán aquí cuando alguien complete la encuesta.</p>;
  }
  return (
    <div className="grid gap-4">
      {encuesta.preguntas.filter((p) => conOpciones(p.tipo)).map((p) => {
        // Las opciones que ya no existen se siguen contando si alguien las eligió.
        const conteo = new Map(p.opciones.map((o) => [o, 0]));
        let total = 0;
        for (const envio of envios) {
          const r = envio.respuestas.find((x) => x.id === p.id);
          if (!r || !conOpciones(r.tipo)) continue;
          total++;
          for (const v of r.valores) conteo.set(v, (conteo.get(v) ?? 0) + 1);
        }
        return (
          <section key={p.id} className="rounded-[28px] bg-white p-6 sm:p-8">
            <h3 className="text-xl">{p.texto}</h3>
            <p className="mt-2 text-sm text-tinta">{plural(total, "respuesta", "respuestas")}</p>
            <ul className="mt-4 grid gap-4">
              {[...conteo].map(([o, n]) => {
                const porcentaje = total ? Math.round((n / total) * 100) : 0;
                return (
                  <li key={o}>
                    <p className="flex justify-between gap-4">
                      <span className="min-w-0 break-words">{o}</span>
                      <span className="shrink-0 font-semibold">{n} ({porcentaje} %)</span>
                    </p>
                    <div aria-hidden="true" className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-lila-claro">
                      <div className="h-full rounded-full bg-violeta" style={{ width: `${porcentaje}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section className="rounded-[28px] bg-white p-6 sm:p-8">
        <h3 className="text-xl">Respuestas de cada persona</h3>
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
