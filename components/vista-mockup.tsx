"use client";
import { useEffect, useRef, useState } from "react";
import { componer, LADO, type Capa } from "@/lib/mockup";
import type { Producto } from "@/lib/products";

/** Pinta el producto con sus capas. Mientras llega un cuadro nuevo, conserva el anterior. */
export function VistaMockup({
  producto,
  color,
  capas,
  etiqueta,
  onListo,
  className = "",
}: {
  producto: Producto;
  color: string;
  capas: Capa[];
  etiqueta: string;
  onListo?: (img: ImageData) => void;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const enCurso = useRef(false);
  const pendiente = useRef<(() => Promise<void>) | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");

  useEffect(() => {
    let vigente = true;
    const pintar = async () => {
      try {
        const img = await componer(producto, color, capas);
        // Durante un arrastre se pintan también los cuadros intermedios.
        ref.current?.getContext("2d")?.putImageData(img, 0, 0);
        if (vigente) {
          setEstado("listo");
          onListo?.(img);
        }
      } catch {
        if (vigente) setEstado("error");
      }
    };
    pendiente.current = pintar;
    const ciclo = async () => {
      if (enCurso.current) return;
      enCurso.current = true;
      while (pendiente.current) {
        const f = pendiente.current;
        pendiente.current = null;
        await f();
        await new Promise(requestAnimationFrame);
      }
      enCurso.current = false;
    };
    void ciclo();
    return () => {
      vigente = false;
    };
  }, [producto, color, capas, onListo]);

  return (
    <div className={`relative aspect-square overflow-hidden bg-lila ${className}`}>
      <canvas ref={ref} width={LADO} height={LADO} role="img" aria-label={etiqueta} className="absolute inset-0 size-full" />
      {estado !== "listo" && (
        <p role="status" className="absolute inset-0 grid place-items-center p-6 text-center font-medium text-tinta">
          {estado === "cargando" ? "Preparando la vista previa…" : "No se pudo cargar la vista previa. Recarga la página."}
        </p>
      )}
    </div>
  );
}
