"use client";
import { createContext, use } from "react";
import type { SiteConfig } from "@/lib/config";

const Contexto = createContext<SiteConfig | null>(null);

export function ConfigProvider({ config, children }: { config: SiteConfig; children: React.ReactNode }) {
  return <Contexto value={config}>{children}</Contexto>;
}

export function useConfig() {
  const c = use(Contexto);
  if (!c) throw new Error("Falta ConfigProvider");
  return c;
}
