// Ideas de la portada. Cada una se abre en el editor con ?idea=<id>, lista para cambiarla.
// Las imágenes de public/ideas/<id>.webp son capturas de "Ver resultado": si cambias una idea, vuelve a capturarla.
import type { Capa } from "./mockup";
import { productoDe, type ProductoId } from "./products";

export type Idea = { id: string; titulo: string; texto: string; producto: ProductoId; color: string; capas: Capa[] };

const dibujo = (nombre: string, ancho: number, y: number): Capa => ({
  id: "dibujo", tipo: "imagen", x: 0.5, y, ancho, rot: 0, src: `/ideas/${nombre}.svg`, nombre: `${nombre}.svg`, vector: true,
});
const frase = (texto: string, color: string, fuente: string, ancho: number, y: number, rot = 0): Capa => ({
  id: "frase", tipo: "texto", x: 0.5, y, ancho, rot, texto, color, fuente,
});

export const IDEAS: Idea[] = [
  {
    id: "perro", titulo: "El jefe de la casa", texto: "Cambia a Tobi por el nombre de tu mascota.", producto: "mug", color: "menta",
    capas: [dibujo("perro", 0.6, 0.37), frase("Tobi, el jefe", "#2b0936", "pacifico", 0.68, 0.85)],
  },
  {
    id: "colibri", titulo: "Colibrí", texto: "Una frase corta para llevar puesta.", producto: "camiseta", color: "crema",
    capas: [dibujo("colibri", 0.76, 0.32), frase("Vuela bonito", "#5f1ccb", "pacifico", 0.8, 0.74, -4)],
  },
  {
    id: "cactus", titulo: "Toma agüita", texto: "Un recordatorio para el escritorio o el gimnasio.", producto: "termo", color: "amarillo",
    capas: [dibujo("cactus", 0.82, 0.33), frase("Toma\nagüita", "#2b0936", "anton", 0.62, 0.75)],
  },
  {
    id: "luna", titulo: "Sueños por cumplir", texto: "Para anotar metas, planes y listas.", producto: "cuaderno", color: "noche",
    capas: [dibujo("luna", 0.58, 0.38), frase("Sueños por cumplir", "#ffffff", "pacifico", 0.74, 0.84)],
  },
  {
    id: "tinto", titulo: "Primero un tinto", texto: "Para quien no habla antes del café.", producto: "mug", color: "crema",
    capas: [dibujo("tinto", 0.58, 0.36), frase("PRIMERO UN TINTO", "#2b0936", "anton", 0.72, 0.85)],
  },
  {
    id: "astronauta", titulo: "En mi órbita", texto: "Pon el nombre de tu grupo o tu apodo.", producto: "camiseta", color: "violeta",
    capas: [dibujo("astronauta", 0.8, 0.34), frase("EN MI ÓRBITA", "#fdb901", "anton", 0.8, 0.77)],
  },
  {
    id: "cohete", titulo: "Rumbo a lo mío", texto: "Para quien está empezando su negocio.", producto: "termo", color: "violeta",
    capas: [dibujo("cohete", 0.82, 0.33), frase("Rumbo a\nlo mío", "#ffffff", "bricolage", 0.8, 0.75)],
  },
  {
    id: "bombillo", titulo: "Ideas que crecen", texto: "Agrega tu nombre o el logo de tu marca.", producto: "cuaderno", color: "rosa",
    capas: [dibujo("bombillo", 0.56, 0.37), frase("Ideas que crecen", "#2b0936", "bricolage", 0.74, 0.84)],
  },
];

export const ideaDe = (id: string | null) => IDEAS.find((i) => i.id === id);
export const productoDeIdea = (i: Idea) => productoDe(i.producto).nombre;
