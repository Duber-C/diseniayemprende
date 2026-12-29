"use client";

export function Paleta({
  colores,
  valor,
  onCambio,
}: {
  colores: readonly { id: string; nombre: string; hex: string }[];
  valor: string;
  onCambio: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">
        Color del producto: <span className="font-normal">{colores.find((c) => c.id === valor)?.nombre}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {colores.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-label={c.nombre}
            aria-pressed={c.id === valor}
            onClick={() => onCambio(c.id)}
            style={{ backgroundColor: c.hex }}
            className="size-11 rounded-full border border-noche/25 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-violeta"
          />
        ))}
      </div>
    </fieldset>
  );
}
