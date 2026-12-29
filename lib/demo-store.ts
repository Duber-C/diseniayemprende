"use client";
// Membresía, diseños y pedidos SIMULADOS. Todo vive en este navegador; nada se cobra ni se envía.
import { useSyncExternalStore } from "react";
import type { PlanId } from "./config";
import type { Capa } from "./mockup";
import type { ProductoId } from "./products";

export type Diseno = { id: string; producto: ProductoId; color: string; miniatura: string; fecha: number };
export type Pedido = {
  id: string;
  disenoId: string;
  producto: ProductoId;
  miniatura: string;
  talla?: string;
  cantidad: number;
  incluidas: number;
  total: number;
  fecha: number;
};
export type Demo = {
  plan: { id: PlanId; desde: number; usadas: number } | null;
  disenos: Diseno[];
  pedidos: Pedido[];
};

const CLAVE = "dye-demo-v1";
const VACIO: Demo = { plan: null, disenos: [], pedidos: [] };
let actual: Demo | null = null;
const oyentes = new Set<() => void>();

function leer(): Demo {
  if (!actual) {
    try {
      actual = { ...VACIO, ...JSON.parse(localStorage.getItem(CLAVE) ?? "{}") } as Demo;
    } catch {
      actual = VACIO;
    }
  }
  return actual;
}

export function actualizarDemo(cambio: (d: Demo) => Demo) {
  actual = cambio(leer());
  try {
    localStorage.setItem(CLAVE, JSON.stringify(actual));
  } catch {
    // Sin espacio o en modo privado: sigue funcionando hasta cerrar la pestaña.
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  const otraPestana = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      actual = null;
      f();
    }
  };
  oyentes.add(f);
  window.addEventListener("storage", otraPestana);
  return () => {
    oyentes.delete(f);
    window.removeEventListener("storage", otraPestana);
  };
}

export const useDemo = () => useSyncExternalStore(suscribir, leer, () => VACIO);

export const ahora = () => Date.now();
export const nuevoId = () => crypto.randomUUID().slice(0, 8);

// ---------- borradores (IndexedDB, porque las fotos no caben en localStorage) ----------
export type Trabajo = { producto: ProductoId; color: string; capas: Capa[]; disenoId?: string; idea?: string };

function tienda<T>(modo: IDBTransactionMode, usar: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((ok, mal) => {
    const abrir = indexedDB.open("dye", 1);
    abrir.onupgradeneeded = () => abrir.result.createObjectStore("trabajos");
    abrir.onerror = () => mal(abrir.error);
    abrir.onsuccess = () => {
      const db = abrir.result;
      const tx = db.transaction("trabajos", modo);
      const r = usar(tx.objectStore("trabajos"));
      tx.oncomplete = () => {
        db.close();
        ok(r.result);
      };
      tx.onerror = tx.onabort = () => {
        db.close();
        mal(tx.error);
      };
    };
  });
}

export const BORRADOR = "borrador";
export const guardarTrabajo = (id: string, t: Trabajo) => tienda("readwrite", (s) => s.put(t, id));
export const leerTrabajo = (id: string) => tienda<Trabajo | undefined>("readonly", (s) => s.get(id));
export const borrarTrabajo = (id: string) => tienda("readwrite", (s) => s.delete(id));
