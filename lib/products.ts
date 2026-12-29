import type { Superficie } from "./mockup";

export type ProductoId = "mug" | "camiseta" | "termo" | "cuaderno";

export type Producto = {
  id: ProductoId;
  titulo: string; // tarjeta de la portada
  nombre: string; // singular, para el editor
  texto: string;
  /** Área imprimible en cm. */
  area: { w: number; h: number };
  /** Dónde cae el área imprimible en la foto de 1000 × 1000. */
  superficie: Superficie;
  colorInicial: string;
  tallas?: string[];
};

export const COLORES = [
  { id: "blanco", nombre: "Blanco", hex: "#fbfaf8" },
  { id: "crema", nombre: "Crema", hex: "#f1e6d2" },
  { id: "lila", nombre: "Lila", hex: "#cbb4e8" },
  { id: "rosa", nombre: "Rosa", hex: "#f6bfcb" },
  { id: "amarillo", nombre: "Amarillo", hex: "#fdc53a" },
  { id: "menta", nombre: "Menta", hex: "#a5dcc6" },
  { id: "violeta", nombre: "Violeta", hex: "#7f45dd" },
  { id: "noche", nombre: "Noche", hex: "#3a2a45" },
] as const;

export const colorDe = (id: string) => COLORES.find((c) => c.id === id) ?? COLORES[0];

export const PRODUCTOS: Producto[] = [
  {
    id: "mug",
    titulo: "Mugs Personalizados",
    nombre: "Mug",
    texto: "Transforma tus momentos favoritos en un refugio de sabor con diseños exclusivos.",
    area: { w: 9, h: 8 },
    superficie: { tipo: "cilindro", cx: [469, 468], r: [219, 212], y: [290, 676], comba: [31, 33], angulo: 1.05 },
    colorInicial: "blanco",
  },
  {
    id: "camiseta",
    titulo: "Camisetas Personalizadas",
    nombre: "Camiseta",
    texto: "Expresa tu estilo único con prendas que cuentan tu historia y tu alegría.",
    area: { w: 28, h: 36 },
    superficie: { tipo: "plano", p: [[334, 318], [630, 318], [634, 700], [330, 700]] },
    colorInicial: "blanco",
    tallas: ["XS", "S", "M", "L", "XL", "XXL"],
  },
  {
    id: "termo",
    titulo: "Termos y Vasos",
    nombre: "Termo",
    texto: "Calienta tu día con productos duraderos que reflejan tu personalidad.",
    area: { w: 7, h: 13 },
    superficie: { tipo: "cilindro", cx: [501, 501], r: [140, 140], y: [350, 850], comba: [6, 12], angulo: 1.0 },
    colorInicial: "lila",
  },
  {
    id: "cuaderno",
    titulo: "Libros y Cuadernos",
    nombre: "Cuaderno",
    texto: "Un espacio para tus ideas con portadas que cuentan tu historia única.",
    area: { w: 16, h: 16 },
    superficie: { tipo: "plano", p: [[98, 440], [482, 236], [918, 497], [512, 754]] },
    colorInicial: "rosa",
  },
];

export const productoDe = (id: string | null | undefined) => PRODUCTOS.find((p) => p.id === id) ?? PRODUCTOS[0];

export const EJEMPLOS = [
  { id: "flor", nombre: "Flor" },
  { id: "sol", nombre: "Sol" },
  { id: "estrella", nombre: "Estrella" },
  { id: "gato", nombre: "Gato" },
  { id: "corazon", nombre: "Corazón" },
  { id: "montana", nombre: "Montaña" },
];
