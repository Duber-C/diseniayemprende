"use client";
type Metodo = "tarjeta" | "nequi" | "pse";

const METODOS: [Metodo, string, string][] = [
  ["tarjeta", "Tarjeta de prueba", "Terminada en 4242"],
  ["nequi", "Nequi", "Aprobación simulada"],
  ["pse", "PSE", "Banco de prueba"],
];

/** Selector de pago ficticio. No tiene campos de tarjeta a propósito: nadie debe escribir datos reales. */
export function PagoDemo() {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">Forma de pago</legend>
      <div className="grid gap-2">
        {METODOS.map(([id, nombre, detalle], i) => (
          <label key={id} className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-linea px-4 py-2 has-checked:border-violeta has-checked:bg-lila-claro">
            <input type="radio" name="metodo" value={id} defaultChecked={i === 0} className="size-5 accent-violeta" />
            <span className="font-semibold">{nombre}</span>
            <span className="ml-auto text-right text-sm text-tinta">{detalle}</span>
          </label>
        ))}
      </div>
      <p className="mt-3 rounded-xl bg-sol px-4 py-3 text-sm font-medium">Es una demostración: no se cobra nada.</p>
    </fieldset>
  );
}

export const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));
