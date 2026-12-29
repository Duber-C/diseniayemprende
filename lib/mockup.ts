// Motor de mockups: imprime capas sobre la foto real del producto.
// Cada producto tiene una foto base y un mapa de sombras (gris = luz, alfa = tela/cerámica).
import { colorDe, type Producto } from "./products";

export type Punto = [number, number];
export type Superficie =
  | { tipo: "plano"; p: [Punto, Punto, Punto, Punto] }
  | {
      tipo: "cilindro";
      cx: Punto; // centro arriba / abajo
      r: Punto; // radio arriba / abajo
      y: Punto; // altura del borde arriba / abajo
      comba: Punto; // cuánto baja la curva en el centro
      angulo: number; // medio ángulo visible del área
    };

export type Capa = {
  id: string;
  tipo: "imagen" | "texto";
  x: number;
  y: number;
  ancho: number; // fracción del ancho del área
  rot: number; // grados
  // imagen
  src?: string;
  nombre?: string;
  vector?: boolean;
  px?: number; // ancho original en píxeles
  sinFondo?: boolean;
  // texto
  texto?: string;
  color?: string;
  fuente?: string;
};

export const LADO = 1000;
const LUZ = 200; // valor del mapa que equivale a "color sin cambios"

// ---------- geometría ----------
type Mapa = { uv: (x: number, y: number) => Punto; xy: (u: number, v: number) => Punto };

function homografia(p: [Punto, Punto, Punto, Punto]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1];
}

function invertir(m: number[]) {
  const [a, b, c, d, e, f, g, h, i] = m;
  return [
    e * i - f * h, c * h - b * i, b * f - c * e,
    f * g - d * i, a * i - c * g, c * d - a * f,
    d * h - e * g, b * g - a * h, a * e - b * d,
  ];
}

const aplicar = (m: number[], x: number, y: number): Punto => {
  const w = m[6] * x + m[7] * y + m[8];
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w];
};

const mezcla = (a: Punto, t: number) => a[0] + (a[1] - a[0]) * t;

export function mapaDe(s: Superficie): Mapa {
  if (s.tipo === "plano") {
    const m = homografia(s.p);
    const inv = invertir(m);
    return { xy: (u, v) => aplicar(m, u, v), uv: (x, y) => aplicar(inv, x, y) };
  }
  return {
    xy: (u, v) => {
      const a = (u * 2 - 1) * s.angulo;
      const c = Math.cos(a);
      const arriba = s.y[0] + s.comba[0] * c;
      const abajo = s.y[1] + s.comba[1] * c;
      return [mezcla(s.cx, v) + mezcla(s.r, v) * Math.sin(a), arriba + (abajo - arriba) * v];
    },
    uv: (x, y) => {
      let v = (y - s.y[0]) / (s.y[1] - s.y[0]);
      let sen = 0;
      for (let i = 0; i < 3; i++) {
        sen = Math.max(-0.995, Math.min(0.995, (x - mezcla(s.cx, v)) / mezcla(s.r, v)));
        const c = Math.sqrt(1 - sen * sen);
        const arriba = s.y[0] + s.comba[0] * c;
        v = (y - arriba) / (s.y[1] + s.comba[1] * c - arriba);
      }
      return [(Math.asin(sen) / s.angulo + 1) / 2, v];
    },
  };
}

// ---------- carga ----------
const imagenes = new Map<string, Promise<HTMLImageElement>>();

export function cargarImagen(src: string): Promise<HTMLImageElement> {
  let p = imagenes.get(src);
  if (!p) {
    p = new Promise((ok, mal) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => {
        imagenes.delete(src);
        mal(new Error("No se pudo abrir la imagen"));
      };
      img.src = src;
    });
    imagenes.set(src, p);
  }
  return p;
}

function lienzo(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d", { willReadFrequently: true })!] as const;
}

async function pixeles(src: string) {
  const [, ctx] = lienzo(LADO, LADO);
  ctx.drawImage(await cargarImagen(src), 0, 0, LADO, LADO);
  return ctx.getImageData(0, 0, LADO, LADO).data;
}

type Escena = {
  base: Uint8ClampedArray;
  sombra: Uint8ClampedArray;
  idx: Uint32Array; // píxeles dentro del área imprimible
  uv: Float32Array;
};
const escenas = new Map<string, Promise<Escena>>();

function escenaDe(p: Producto): Promise<Escena> {
  let e = escenas.get(p.id);
  if (!e) {
    e = (async () => {
      const [base, sombra] = await Promise.all([
        pixeles(`/mockups/${p.id}-base.jpg`),
        pixeles(`/mockups/${p.id}-sombra.webp`),
      ]);
      const { uv } = mapaDe(p.superficie);
      const idx: number[] = [];
      const coords: number[] = [];
      for (let y = 0; y < LADO; y++)
        for (let x = 0; x < LADO; x++) {
          const i = y * LADO + x;
          if (!sombra[i * 4 + 3]) continue;
          const [u, v] = uv(x + 0.5, y + 0.5);
          if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
            idx.push(i);
            coords.push(u, v);
          }
        }
      return { base, sombra, idx: Uint32Array.from(idx), uv: Float32Array.from(coords) };
    })();
    e.catch(() => escenas.delete(p.id));
    escenas.set(p.id, e);
  }
  return e;
}

// ---------- capas ----------
export const FUENTES = [
  { id: "bricolage", nombre: "Bricolage", variable: "--font-bricolage", peso: 700 },
  { id: "pacifico", nombre: "Pacifico", variable: "--font-pacifico", peso: 400 },
  { id: "anton", nombre: "Anton", variable: "--font-anton", peso: 400 },
  { id: "dm", nombre: "DM Sans", variable: "--font-dm", peso: 500 },
];

function fuenteCss(id: string | undefined, px: number) {
  const f = FUENTES.find((x) => x.id === id) ?? FUENTES[0];
  const familia = getComputedStyle(document.documentElement).getPropertyValue(f.variable).trim() || "sans-serif";
  return `${f.peso} ${px}px ${familia}`;
}

let medidor: CanvasRenderingContext2D | undefined;
function medirTexto(capa: Capa) {
  medidor ??= lienzo(1, 1)[1];
  medidor.font = fuenteCss(capa.fuente, 100);
  const lineas = (capa.texto || " ").split("\n");
  const w = Math.max(40, ...lineas.map((l) => medidor!.measureText(l).width)) + 16;
  return { lineas, w, h: lineas.length * 118 + 24 };
}

const recortes = new Map<string, HTMLCanvasElement>();
/** Vuelve transparente el blanco del fondo (logos en JPG, dibujos escaneados). */
function sinBlanco(src: string, img: HTMLImageElement) {
  let c = recortes.get(src);
  if (!c) {
    const [canvas, ctx] = lienzo(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < d.data.length; i += 4) {
      const min = Math.min(d.data[i], d.data[i + 1], d.data[i + 2]);
      if (min > 215) d.data[i + 3] *= Math.max(0, (245 - min) / 30);
    }
    ctx.putImageData(d, 0, 0);
    recortes.set(src, (c = canvas));
  }
  return c;
}

/** Alto / ancho de la capa. */
async function proporcion(capa: Capa) {
  if (capa.tipo === "texto") {
    await document.fonts.load(fuenteCss(capa.fuente, 100), capa.texto || "a").catch(() => null);
    const m = medirTexto(capa);
    return m.h / m.w;
  }
  const img = await cargarImagen(capa.src!);
  return (img.naturalHeight || 1) / (img.naturalWidth || 1);
}

/** Esquinas de la capa en coordenadas del área (0 a 1). */
export async function esquinas(capa: Capa, area: { w: number; h: number }): Promise<Punto[]> {
  const w = capa.ancho * area.w;
  const h = w * (await proporcion(capa));
  const r = (capa.rot * Math.PI) / 180;
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Punto[]).map(([a, b]) => {
    const dx = (a * w) / 2, dy = (b * h) / 2;
    return [
      capa.x + (dx * Math.cos(r) - dy * Math.sin(r)) / area.w,
      capa.y + (dx * Math.sin(r) + dy * Math.cos(r)) / area.h,
    ];
  });
}

/** Reduce la capa si no cabe en el área (por ejemplo, al pasar de camiseta a gorra). */
export async function ajustarAlArea(capa: Capa, area: { w: number; h: number }): Promise<Capa> {
  const maximo = (0.85 * area.h) / ((await proporcion(capa)) * area.w);
  return capa.ancho > maximo ? { ...capa, ancho: maximo } : capa;
}

async function dibujarCapas(p: Producto, capas: Capa[]) {
  const escala = 1000 / Math.max(p.area.w, p.area.h);
  const [canvas, ctx] = lienzo(Math.round(p.area.w * escala), Math.round(p.area.h * escala));
  const listas = await Promise.all(
    capas.map(async (c) => ({ c, prop: await proporcion(c), img: c.src ? await cargarImagen(c.src) : null })),
  );
  ctx.imageSmoothingQuality = "high";
  for (const { c, prop, img } of listas) {
    const w = c.ancho * canvas.width;
    ctx.save();
    ctx.translate(c.x * canvas.width, c.y * canvas.height);
    ctx.rotate((c.rot * Math.PI) / 180);
    if (img) {
      ctx.drawImage(c.sinFondo ? sinBlanco(c.src!, img) : img, -w / 2, (-w * prop) / 2, w, w * prop);
    } else {
      const m = medirTexto(c);
      ctx.scale(w / m.w, w / m.w);
      ctx.font = fuenteCss(c.fuente, 100);
      ctx.fillStyle = c.color ?? "#2b0936";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      m.lineas.forEach((l, i) => ctx.fillText(l, 0, (i - (m.lineas.length - 1) / 2) * 118));
    }
    ctx.restore();
  }
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

// ---------- composición ----------
export async function componer(p: Producto, colorId: string, capas: Capa[]): Promise<ImageData> {
  const [escena, tex] = await Promise.all([escenaDe(p), capas.length ? dibujarCapas(p, capas) : null]);
  const { base, sombra, idx, uv } = escena;
  const hex = parseInt(colorDe(colorId).hex.slice(1), 16);
  const rgb = [hex >> 16, (hex >> 8) & 255, hex & 255];
  const out = new ImageData(LADO, LADO);
  const o = out.data;
  o.set(base);
  for (let i = 0; i < o.length; i += 4) {
    const a = sombra[i + 3] / 255;
    if (!a) continue;
    const luz = sombra[i] / LUZ;
    for (let k = 0; k < 3; k++) o[i + k] = base[i + k] * (1 - a) + Math.min(255, rgb[k] * luz) * a;
  }
  if (tex) {
    const { data: t, width: tw, height: th } = tex;
    for (let n = 0; n < idx.length; n++) {
      const tx = Math.min(tw - 1.001, Math.max(0, uv[n * 2] * tw - 0.5));
      const ty = Math.min(th - 1.001, Math.max(0, uv[n * 2 + 1] * th - 0.5));
      const x0 = tx | 0, y0 = ty | 0, fx = tx - x0, fy = ty - y0;
      const q = (y0 * tw + x0) * 4;
      const w0 = (1 - fx) * (1 - fy) * t[q + 3];
      const w1 = fx * (1 - fy) * t[q + 7];
      const w2 = (1 - fx) * fy * t[q + tw * 4 + 3];
      const w3 = fx * fy * t[q + tw * 4 + 7];
      const wa = w0 + w1 + w2 + w3;
      if (wa < 0.5) continue;
      const i = idx[n] * 4;
      const a = (wa / 255) * (sombra[i + 3] / 255) * 0.97;
      const luz = sombra[i] / LUZ;
      for (let k = 0; k < 3; k++) {
        const c = (t[q + k] * w0 + t[q + 4 + k] * w1 + t[q + tw * 4 + k] * w2 + t[q + tw * 4 + 4 + k] * w3) / wa;
        o[i + k] = o[i + k] * (1 - a) + Math.min(255, c * luz) * a;
      }
    }
  }
  return out;
}

export function exportar(img: ImageData, lado: number, tipo: "image/png" | "image/jpeg") {
  const [grande, g] = lienzo(LADO, LADO);
  g.putImageData(img, 0, 0);
  if (lado === LADO) return grande.toDataURL(tipo, 0.85);
  const [chico, c] = lienzo(lado, lado);
  c.imageSmoothingQuality = "high";
  c.drawImage(grande, 0, 0, lado, lado);
  return chico.toDataURL(tipo, 0.85);
}

// ---------- archivos ----------
export const MAX_MB = 15;

export async function capaDesdeArchivo(archivo: File): Promise<Capa> {
  const esSvg = archivo.type === "image/svg+xml" || /\.svg$/i.test(archivo.name);
  if (!esSvg && !archivo.type.startsWith("image/")) {
    throw new Error("Ese archivo no es una imagen. Sube un SVG, PNG, JPG o WebP.");
  }
  if (archivo.size > MAX_MB * 1024 * 1024) throw new Error(`La imagen pesa más de ${MAX_MB} MB. Prueba con una más liviana.`);

  const comun = { id: crypto.randomUUID(), tipo: "imagen" as const, x: 0.5, y: 0.5, rot: 0, nombre: archivo.name };
  if (esSvg) return { ...comun, ...(await svgSeguro(await archivo.text())), ancho: 0.7, vector: true };

  const url = URL.createObjectURL(archivo);
  try {
    const img = await cargarImagen(url).catch(() => {
      throw new Error("El navegador no puede abrir ese formato. Conviértelo a JPG o PNG e inténtalo de nuevo.");
    });
    const f = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight));
    const [c, ctx] = lienzo(Math.max(1, Math.round(img.naturalWidth * f)), Math.max(1, Math.round(img.naturalHeight * f)));
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const src = archivo.type === "image/jpeg" ? c.toDataURL("image/jpeg", 0.92) : c.toDataURL("image/png");
    return { ...comun, src, px: img.naturalWidth, ancho: 0.7 };
  } finally {
    imagenes.delete(url);
    URL.revokeObjectURL(url);
  }
}

/** El SVG solo se usa dentro de <img>, donde los scripts no corren. Aquí se asegura que tenga tamaño. */
async function svgSeguro(texto: string) {
  const doc = new DOMParser().parseFromString(texto, "image/svg+xml");
  const svg = doc.documentElement;
  if (svg.nodeName.toLowerCase() !== "svg" || doc.querySelector("parsererror")) {
    throw new Error("Ese SVG está dañado. Vuelve a exportarlo e inténtalo de nuevo.");
  }
  const vb = (svg.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);
  const medida = (n: string) => {
    const v = svg.getAttribute(n) ?? "";
    return v.includes("%") ? NaN : parseFloat(v);
  };
  const w = vb.length === 4 && vb[2] > 0 ? vb[2] : medida("width") || 300;
  const h = vb.length === 4 && vb[3] > 0 ? vb[3] : medida("height") || 300;
  if (vb.length !== 4) svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  // Se rasteriza grande para que se vea nítido en la vista previa.
  const f = 1200 / Math.max(w, h);
  svg.setAttribute("width", String(w * f));
  svg.setAttribute("height", String(h * f));
  const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(doc));
  await cargarImagen(src).catch(() => {
    throw new Error("Ese SVG no se puede mostrar. Vuelve a exportarlo e inténtalo de nuevo.");
  });
  return { src };
}

export function capaEjemplo(id: string, ancho = 0.7, clave = `ejemplo-${id}`): Capa {
  return { id: clave, tipo: "imagen", x: 0.5, y: 0.5, ancho, rot: 0, src: `/ejemplos/${id}.svg`, nombre: `${id}.svg`, vector: true };
}

export function calidad(capa: Capa, area: { w: number }) {
  if (capa.tipo === "texto" || capa.vector) return { nivel: "buena", texto: "Vectorial: se imprime nítido a cualquier tamaño" } as const;
  const dpi = (capa.px ?? 0) / ((capa.ancho * area.w) / 2.54);
  if (dpi >= 180) return { nivel: "buena", texto: "Buena calidad para imprimir" } as const;
  if (dpi >= 100) return { nivel: "media", texto: "Calidad aceptable. Más pequeña se verá mejor" } as const;
  return { nivel: "baja", texto: "Se verá borrosa a este tamaño. Redúcela o sube una más grande" } as const;
}
