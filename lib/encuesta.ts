// Encuesta editable desde /admin/encuesta. Este archivo es seguro para el navegador.

export const TIPOS = {
  opcion: "Elegir una opción",
  varias: "Elegir varias opciones",
  texto: "Texto corto",
  parrafo: "Texto largo",
  correo: "Correo electrónico",
} as const;
export type TipoPregunta = keyof typeof TIPOS;

export type Pregunta = {
  id: string;
  texto: string;
  tipo: TipoPregunta;
  obligatoria: boolean;
  opciones: string[];
};

export type Encuesta = { titulo: string; descripcion: string; preguntas: Pregunta[] };

/** Guarda el texto de la pregunta para que la respuesta se entienda aunque la encuesta cambie. */
export type Respuesta = { id: string; pregunta: string; tipo: TipoPregunta; valores: string[] };
export type Envio = { fecha: string; respuestas: Respuesta[] };

export const conOpciones = (tipo: TipoPregunta) => tipo === "opcion" || tipo === "varias";

const MAX_PREGUNTAS = 50;
const MAX_OPCIONES = 30;
export const MAX_TEXTO = 200;
export const MAX_PARRAFO = 2000;

const opcion = (id: string, texto: string, opciones: string[]): Pregunta => ({ id, texto, tipo: "opcion", obligatoria: true, opciones });

export const ENCUESTA_INICIAL: Encuesta = {
  titulo: "Suscripción de productos personalizados",
  descripcion:
    "Queremos conocer tus gustos y preferencias sobre un nuevo servicio de suscripción mensual que te permitirá personalizar productos con tus propios diseños, frases, fotografías e ideas. Tu opinión nos ayudará a crear un servicio que se ajuste a tus necesidades y presupuesto.",
  preguntas: [
    { id: "nombre", texto: "Nombres y apellido", tipo: "texto", obligatoria: true, opciones: [] },
    { id: "correo", texto: "Correo electrónico", tipo: "correo", obligatoria: false, opciones: [] },
    opcion("productos", "1. ¿Qué productos te gustaría personalizar?", [
      "Mugs o pocillos.",
      "Camisetas.",
      "Termos y botellas.",
      "Cuadernos y libros.",
      "Todos los anteriores.",
    ]),
    opcion("frecuencia", "2. ¿Con qué frecuencia compras productos personalizados?", [
      "Cada semana.",
      "Una vez al mes.",
      "En ocasiones especiales.",
      "Casi nunca.",
    ]),
    opcion("disenos", "3. ¿Qué tipo de diseños te gustaría utilizar?", [
      "Fotografías personales y familiares.",
      "Frases motivacionales.",
      "Diseños modernos y tendencias.",
      "Diseños propios creados por mí.",
    ]),
    opcion("suscripcion", "4. ¿Te gustaría pagar una suscripción mensual para personalizar productos?", [
      "Sí, me parece una excelente idea.",
      "Sí, dependiendo de los beneficios.",
      "Tal vez, quisiera conocer más información.",
      "No, prefiero pagar por cada producto.",
    ]),
    opcion("presupuesto", "5. ¿Cuánto estarías dispuesto(a) a pagar mensualmente por una suscripción?", [
      "$20.000.",
      "$25.000.",
      "Más de $30.000.",
      "No pagaría una suscripción.",
    ]),
    opcion("plan", "6. ¿Cuál de estos planes de suscripción elegirías?", [
      "Plan básico – $20.000: descuentos especiales y acceso a diseños exclusivos.",
      "Plan intermedio – $25.000: descuentos, diseños exclusivos y prioridad en pedidos.",
      "Plan premium – $30.000: mayores descuentos, diseños exclusivos y beneficios especiales",
    ]),
    opcion("beneficio", "7. ¿Qué beneficio te motivaría más a adquirir la suscripción?", [
      "Personalización de productos con mis propias fotografías.",
      "Prioridad en la elaboración de mis pedidos.",
      "Promociones y regalos sorpresa.",
    ]),
    opcion("cantidad", "8. ¿Cuántos productos personalizados te gustaría adquirir al mes?", [
      "2 productos.",
      "3 productos.",
      "4 o más productos.",
      "Depende de la ocasión.",
    ]),
    opcion("recibir", "9. ¿Qué te gustaría recibir al pagar una suscripción?", [
      "Un descuento mensual para comprar productos.",
      "Un producto personalizado incluido.",
      "Créditos acumulables para futuras compras.",
      "Beneficios exclusivos y promociones.",
    ]),
    opcion("medio", "10. ¿Qué medio utilizarías para realizar tus pedidos?", [
      "WhatsApp.",
      "Página web.",
      "Instagram.",
      "Aplicación móvil.",
    ]),
    opcion("cancelar", "11. ¿Qué te haría cancelar una suscripción?", [
      "Que los precios sean muy altos.",
      "Que los diseños no sean como los solicité.",
      "Que no existan suficientes opciones de personalización.",
      "Que los pedidos demoren demasiado.",
    ]),
    { id: "mejoras", texto: "12. ¿Qué mejorarías o agregarías a nuestro sitio web?", tipo: "parrafo", obligatoria: true, opciones: [] },
  ],
};

const limpio = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const objeto = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;

type Errores = Record<string, string>;

/** Valida la encuesta que llega del administrador o de la base de datos. Los errores usan el id de la pregunta. */
export function validarEncuesta(entrada: unknown): { ok: true; encuesta: Encuesta } | { ok: false; errores: Errores } {
  const d = objeto(entrada);
  const errores: Errores = {};
  const titulo = limpio(d.titulo, 150);
  if (!titulo) errores.titulo = "Escribe un título.";

  const lista = Array.isArray(d.preguntas) ? d.preguntas : [];
  if (!lista.length) errores.preguntas = "Agrega al menos una pregunta.";
  if (lista.length > MAX_PREGUNTAS) errores.preguntas = `Usa máximo ${MAX_PREGUNTAS} preguntas.`;

  const ids = new Set<string>();
  const preguntas = lista.slice(0, MAX_PREGUNTAS).map((x): Pregunta => {
    const p = objeto(x);
    const id = typeof p.id === "string" ? p.id : "";
    if (!/^[a-z0-9-]{1,40}$/.test(id) || ids.has(id)) errores.preguntas = "Hay preguntas con un identificador inválido. Recarga la página.";
    ids.add(id);
    const tipo = typeof p.tipo === "string" && Object.hasOwn(TIPOS, p.tipo) ? (p.tipo as TipoPregunta) : "texto";
    const texto = limpio(p.texto, 300);
    const opciones = conOpciones(tipo) && Array.isArray(p.opciones)
      ? [...new Set(p.opciones.map((o) => limpio(o, 300)).filter(Boolean))]
      : [];
    if (!texto) errores[id] = "Escribe la pregunta.";
    else if (conOpciones(tipo) && opciones.length < 2) errores[id] = "Escribe al menos dos opciones distintas, una por línea.";
    else if (opciones.length > MAX_OPCIONES) errores[id] = `Usa máximo ${MAX_OPCIONES} opciones.`;
    return { id, texto, tipo, obligatoria: p.obligatoria === true, opciones };
  });

  if (Object.keys(errores).length) return { ok: false, errores };
  return { ok: true, encuesta: { titulo, descripcion: limpio(d.descripcion, 1000), preguntas } };
}

/** Valida lo que envía un visitante contra las preguntas vigentes. */
export function validarRespuestas(
  preguntas: Pregunta[],
  leer: (id: string) => unknown[],
): { ok: true; respuestas: Respuesta[] } | { ok: false; errores: Errores } {
  const errores: Errores = {};
  const respuestas: Respuesta[] = [];
  for (const p of preguntas) {
    const max = p.tipo === "parrafo" ? MAX_PARRAFO : conOpciones(p.tipo) ? 300 : MAX_TEXTO;
    let valores = [...new Set(leer(p.id).map((v) => limpio(v, max)).filter(Boolean))];
    if (p.tipo !== "varias") valores = valores.slice(0, 1);
    if (!valores.length) {
      if (p.obligatoria) errores[p.id] = conOpciones(p.tipo) ? "Elige una opción." : "Escribe tu respuesta.";
      continue;
    }
    if (conOpciones(p.tipo) && valores.some((v) => !p.opciones.includes(v))) {
      errores[p.id] = "Esta pregunta cambió. Recarga la página para ver las opciones nuevas.";
    } else if (p.tipo === "correo" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores[0])) {
      errores[p.id] = "Escribe un correo válido, por ejemplo nombre@correo.com.";
    }
    respuestas.push({ id: p.id, pregunta: p.texto, tipo: p.tipo, valores });
  }
  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, respuestas };
}

/** Cuántas personas eligieron cada opción. Las opciones que ya no existen se cuentan si alguien las eligió. */
export function contar(p: Pregunta, envios: Envio[]) {
  const conteo = new Map(p.opciones.map((o) => [o, 0]));
  let total = 0;
  for (const envio of envios) {
    const r = envio.respuestas.find((x) => x.id === p.id);
    if (!r || !conOpciones(r.tipo)) continue;
    total++;
    for (const v of r.valores) conteo.set(v, (conteo.get(v) ?? 0) + 1);
  }
  const opciones = [...conteo].map(([texto, n]) => ({ texto, n, porcentaje: total ? Math.round((n / total) * 100) : 0 }));
  return { total, opciones };
}
