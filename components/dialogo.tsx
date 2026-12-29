"use client";
import { useEffect, useId, useRef } from "react";

export function Dialogo({ titulo, onCerrar, children }: { titulo: string; onCerrar: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}
      className="max-h-[calc(100dvh-24px)] w-[min(560px,calc(100vw-24px))] overflow-y-auto rounded-[28px] text-noche"
    >
      <div className="grid gap-5 p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={id} className="text-3xl">{titulo}</h2>
          <button type="button" aria-label="Cerrar" onClick={onCerrar} className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-lila-claro">
            <svg viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
