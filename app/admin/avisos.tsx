import { almacen } from "@/lib/settings";

export function AvisoAlmacen() {
  const donde = almacen();
  if (donde === "supabase") return null;
  return (
    <p className="rounded-2xl bg-sol px-5 py-4 font-medium">
      {donde === "local"
        ? "Supabase no está conectado: los cambios se guardan en un archivo de este computador."
        : "Supabase no está conectado: los cambios no se podrán guardar. Agrega SUPABASE_URL y SUPABASE_SECRET_KEY en Vercel."}
    </p>
  );
}

export function ErrorSupabase({ error }: { error: string }) {
  return (
    <div role="alert" className="rounded-[28px] bg-white p-7">
      <h2 className="text-2xl">No se pudo leer Supabase</h2>
      <p className="mt-3 text-tinta">
        Revisa que ejecutaste todas las migraciones de <code>supabase/migrations</code> y que las variables son correctas.
      </p>
      <p className="mt-3 break-words text-sm">{error}</p>
    </div>
  );
}
