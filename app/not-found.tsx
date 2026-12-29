import Link from "next/link";

export default function NoEncontrada() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-6 bg-lila p-6 text-center">
      <h1 className="text-5xl">Esta página no existe</h1>
      <Link href="/" className="boton boton-lleno">Volver al inicio</Link>
    </main>
  );
}
