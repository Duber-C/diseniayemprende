// Configuración editable desde /admin. Este archivo es seguro para el navegador.

export const PLAN_IDS = ["chispa", "crea", "emprende"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export type Plan = {
  id: PlanId;
  nombre: string;
  precio: number;
  impresiones: number;
};

export type SiteConfig = {
  instagram: string;
  facebook: string;
  tiktok: string;
  whatsappNumero: string;
  whatsappMensaje: string;
  encuestaUrl: string;
  precioImpresion: number;
  planes: Plan[];
};

export const DEFAULT_CONFIG: SiteConfig = {
  instagram: "https://www.instagram.com/",
  facebook: "https://www.facebook.com/",
  tiktok: "",
  whatsappNumero: "",
  whatsappMensaje: "¡Hola! Quiero personalizar un producto con Diseña y Emprende.",
  encuestaUrl: "https://forms.gle/XJScmUBVtbNdna8X8",
  precioImpresion: 35000,
  planes: [
    { id: "chispa", nombre: "Chispa", precio: 49900, impresiones: 2 },
    { id: "crea", nombre: "Crea", precio: 89900, impresiones: 4 },
    { id: "emprende", nombre: "Emprende", precio: 189900, impresiones: 10 },
  ],
};

function esHttps(valor: string) {
  try {
    return new URL(valor).protocol === "https:";
  } catch {
    return false;
  }
}

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Valida datos sin confianza (formulario o base de datos). */
export function validarConfig(
  entrada: unknown,
): { ok: true; config: SiteConfig } | { ok: false; errores: Record<string, string> } {
  const d = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  const errores: Record<string, string> = {};

  const enlace = (campo: string, obligatorio: boolean) => {
    const v = texto(d[campo]);
    if (!v && !obligatorio) return "";
    if (!esHttps(v)) errores[campo] = "Escribe un enlace completo que empiece por https://";
    return v;
  };
  const entero = (campo: string, valor: unknown, min: number, max: number) => {
    const n = typeof valor === "number" ? valor : texto(valor) === "" ? NaN : Number(texto(valor));
    if (!Number.isInteger(n) || n < min || n > max) {
      errores[campo] = `Escribe un número entero entre ${min} y ${max}, sin puntos.`;
    }
    return n;
  };

  const whatsappNumero = texto(d.whatsappNumero).replace(/[\s()+-]/g, "");
  if (whatsappNumero && !/^\d{8,15}$/.test(whatsappNumero)) {
    errores.whatsappNumero = "Usa solo números con el indicativo del país, por ejemplo 573001234567.";
  }

  const planesEntrada = Array.isArray(d.planes) ? (d.planes as Record<string, unknown>[]) : [];
  const planes = DEFAULT_CONFIG.planes.map((base) => {
    const p = planesEntrada.find((x) => x?.id === base.id) ?? base;
    const nombre = texto(p.nombre).slice(0, 30);
    if (!nombre) errores[`${base.id}.nombre`] = "Escribe un nombre.";
    return {
      id: base.id,
      nombre,
      precio: entero(`${base.id}.precio`, p.precio, 0, 100_000_000),
      impresiones: entero(`${base.id}.impresiones`, p.impresiones, 1, 1000),
    };
  });

  const config: SiteConfig = {
    instagram: enlace("instagram", false),
    facebook: enlace("facebook", false),
    tiktok: enlace("tiktok", false),
    whatsappNumero,
    whatsappMensaje: texto(d.whatsappMensaje).slice(0, 500),
    encuestaUrl: enlace("encuestaUrl", true),
    precioImpresion: entero("precioImpresion", d.precioImpresion, 0, 100_000_000),
    planes,
  };
  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, config };
}

/** Sin número configurado, WhatsApp abre el selector de contactos. */
export function enlaceWhatsapp(config: SiteConfig, mensaje = config.whatsappMensaje) {
  return `https://wa.me/${config.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
}

/** Formato propio para que servidor y navegador escriban lo mismo. */
export function pesos(valor: number) {
  return "$" + String(Math.round(valor)).replace(/\B(?=(\d{3})+$)/g, ".");
}

export const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
