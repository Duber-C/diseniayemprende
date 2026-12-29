"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { pesos, plural } from "@/lib/config";
import {
  actualizarDemo, ahora, BORRADOR, borrarTrabajo, guardarTrabajo, leerTrabajo, nuevoId, useDemo, type Diseno, type Trabajo,
} from "@/lib/demo-store";
import {
  ajustarAlArea, calidad, capaDesdeArchivo, capaEjemplo, esquinas, exportar, FUENTES, LADO, mapaDe, MAX_MB, type Capa, type Punto,
} from "@/lib/mockup";
import { ideaDe } from "@/lib/ideas";
import { COLORES, EJEMPLOS, productoDe, PRODUCTOS, type ProductoId } from "@/lib/products";
import { useConfig } from "./config";
import { Dialogo } from "./dialogo";
import { Paleta } from "./paleta";
import { PedidoDialogo } from "./pedido-dialogo";
import { VistaMockup } from "./vista-mockup";

const COLORES_TEXTO = ["#2b0936", "#ffffff", "#7a2ff0", "#e8376f", "#ff7a59", "#fdb901", "#1f8a70"];
const limitar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function Editor() {
  const params = useSearchParams();
  const idGuardado = params.get("diseno");
  const pedido = params.get("producto");
  const idea = params.get("idea");
  const ruta = `${idGuardado}|${pedido}|${idea}`;
  const [carga, setCarga] = useState<{ ruta: string; n: number; inicial: Trabajo; previas?: Capa[] } | null>(null);

  useEffect(() => {
    let vigente = true;
    const cargar = async () => {
      let t = await leerTrabajo(BORRADOR).catch(() => undefined);
      if (idGuardado) {
        if (t?.disenoId !== idGuardado) t = await leerTrabajo(idGuardado).catch(() => undefined);
      } else if (pedido && t?.disenoId) {
        t = undefined; // ese borrador ya está guardado en la cuenta: aquí empieza uno nuevo
      }
      const elegida = idGuardado ? undefined : ideaDe(idea);
      // Si el borrador ya viene de esta idea, se conserva: así una recarga no borra los cambios.
      if (elegida && (t?.idea !== elegida.id || t.disenoId)) {
        const previas = t?.disenoId ? [] : (t?.capas ?? []);
        const capas = elegida.capas.map((c) => ({ ...c, id: nuevoId() }));
        const inicial = { producto: elegida.producto, color: elegida.color, capas, idea: elegida.id };
        if (vigente) setCarga((x) => ({ ruta, n: (x?.n ?? 0) + 1, inicial, previas }));
        return;
      }
      const p = productoDe(pedido ?? t?.producto);
      const capas = await Promise.all((t?.capas ?? []).map((c) => ajustarAlArea(c, p.area).catch(() => c)));
      if (!vigente) return;
      const inicial = { producto: p.id, color: t?.producto === p.id ? t.color : p.colorInicial, capas, disenoId: idGuardado ?? t?.disenoId, idea: t?.idea };
      setCarga((x) => ({ ruta, n: (x?.n ?? 0) + 1, inicial }));
    };
    void cargar();
    return () => {
      vigente = false;
    };
  }, [ruta, idGuardado, pedido, idea]);

  if (carga?.ruta !== ruta) return <p className="contenedor min-h-[80vh] py-16 text-lg">Abriendo el editor…</p>;
  return <Mesa key={carga.n} inicial={carga.inicial} previas={carga.previas} />;
}

/** `previas`: lo que había en el borrador antes de abrir una idea; se recupera con Deshacer. */
function Mesa({ inicial, previas = [] }: { inicial: Trabajo; previas?: Capa[] }) {
  const config = useConfig();
  const router = useRouter();
  const demo = useDemo();
  const [productoId, setProductoId] = useState<ProductoId>(inicial.producto);
  const [color, setColor] = useState(inicial.color);
  const [capas, setCapas] = useState<Capa[]>(inicial.capas);
  const [pasado, setPasado] = useState<Capa[][]>(previas.length ? [previas] : []);
  const [disenoId, setDisenoId] = useState(inicial.disenoId);
  const [activa, setActiva] = useState<string | null>(null);
  const [resultado, setResultado] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "error" | "ok"; texto: string; enlace?: boolean } | null>(
    previas.length ? { tipo: "ok", texto: "Abrimos la idea. Toca Deshacer para recuperar el diseño que tenías." } : null,
  );
  const [arrastrando, setArrastrando] = useState(false);
  const [ventana, setVentana] = useState<"pedido" | "limite" | "nuevo" | null>(null);
  const [paraPedir, setParaPedir] = useState<Diseno | null>(null);
  const imagen = useRef<ImageData | null>(null);
  const archivo = useRef<HTMLInputElement>(null);

  const producto = productoDe(productoId);
  const capa = capas.find((c) => c.id === activa) ?? null;

  // Borrador automático: sobrevive a recargas y al paso por la membresía.
  const pendiente = useRef<Trabajo | null>(null);
  useEffect(() => {
    const trabajo = { producto: productoId, color, capas, disenoId, idea: inicial.idea };
    pendiente.current = trabajo;
    const t = setTimeout(() => {
      pendiente.current = null;
      void guardarTrabajo(BORRADOR, trabajo).catch(() => null);
    }, 400);
    return () => clearTimeout(t);
  }, [productoId, color, capas, disenoId, inicial.idea]);
  useEffect(
    () => () => {
      if (pendiente.current) void guardarTrabajo(BORRADOR, pendiente.current).catch(() => null);
    },
    [],
  );

  const recordar = useCallback(() => setPasado((p) => [...p.slice(-29), capas]), [capas]);
  const cambiar = (id: string, cambio: Partial<Capa>) =>
    setCapas((cs) => cs.map((c) => (c.id === id ? { ...c, ...cambio } : c)));
  const deshacer = () => {
    const previo = pasado.at(-1);
    if (!previo) return;
    setCapas(previo);
    setPasado((p) => p.slice(0, -1));
  };
  const agregar = (c: Capa) => {
    recordar();
    setCapas((cs) => [...cs, c]);
    setActiva(c.id);
    setResultado(false);
    setAviso(null);
  };
  const quitar = (id: string) => {
    recordar();
    setCapas((cs) => cs.filter((c) => c.id !== id));
    setActiva(null);
  };

  async function subir(f: File | undefined) {
    if (!f) return;
    try {
      const c = await capaDesdeArchivo(f);
      agregar(await ajustarAlArea(c, producto.area));
    } catch (e) {
      setAviso({ tipo: "error", texto: e instanceof Error ? e.message : "No se pudo abrir la imagen." });
    }
  }

  const onListo = useCallback((img: ImageData) => {
    imagen.current = img;
  }, []);

  /** Devuelve el diseño guardado, o null si hace falta una membresía. */
  async function guardar(): Promise<Diseno | null> {
    if (!capas.length || !imagen.current) {
      setAviso({ tipo: "error", texto: "Primero sube una imagen, elige un ejemplo o escribe un texto." });
      return null;
    }
    const existe = demo.disenos.some((d) => d.id === disenoId);
    if (!existe && !demo.plan && demo.disenos.length >= 1) {
      setVentana("limite");
      return null;
    }
    const id = existe ? disenoId! : nuevoId();
    const d: Diseno = { id, producto: producto.id, color, miniatura: exportar(imagen.current, 420, "image/jpeg"), fecha: ahora() };
    actualizarDemo((x) => ({ ...x, disenos: [d, ...x.disenos.filter((y) => y.id !== id)] }));
    setDisenoId(id);
    await guardarTrabajo(id, { producto: producto.id, color, capas, disenoId: id }).catch(() => null);
    return d;
  }

  async function empezarDeCero() {
    await borrarTrabajo(BORRADOR).catch(() => null);
    setCapas([]);
    setPasado([]);
    setDisenoId(undefined);
    setActiva(null);
    setResultado(false);
    setVentana(null);
    setAviso(null);
    router.replace("/disenar");
  }

  function descargar() {
    if (!imagen.current) return;
    const a = document.createElement("a");
    a.href = exportar(imagen.current, LADO, "image/png");
    a.download = `mockup-${producto.id}.png`;
    a.click();
  }

  const restantes = demo.plan
    ? Math.max(0, (config.planes.find((p) => p.id === demo.plan!.id)?.impresiones ?? 0) - demo.plan.usadas)
    : 0;

  return (
    <div className="contenedor grid grid-cols-1 gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10 lg:py-8">
      <h1 className="sr-only">Diseña tu {producto.nombre.toLowerCase()}</h1>

      <section
        aria-label="Vista previa"
        className="min-w-0 lg:sticky lg:top-[96px] lg:self-start"
        onDragOver={(e) => {
          e.preventDefault();
          setArrastrando(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setArrastrando(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setArrastrando(false);
          void subir(e.dataTransfer.files[0]);
        }}
      >
        <div className="relative mx-auto max-w-[min(100%,calc(100svh-190px))] min-w-[min(100%,300px)] overflow-hidden rounded-[32px] bg-lila">
          <VistaMockup producto={producto} color={color} capas={capas} onListo={onListo} etiqueta={`${producto.nombre} con tu diseño`} />
          {!resultado && (
            <Guias
              key={producto.id}
              productoId={producto.id}
              capas={capas}
              activa={activa}
              onActiva={setActiva}
              onInicio={recordar}
              onCambio={cambiar}
              onQuitar={quitar}
            />
          )}
          {!capas.length && (
            <button
              type="button"
              onClick={() => archivo.current?.click()}
              className="absolute inset-x-4 bottom-4 mx-auto max-w-sm rounded-2xl bg-white px-5 py-4 text-center shadow-lg hover:bg-lila"
            >
              <strong className="block text-lg">Sube tu foto o SVG</strong>
              <span className="text-tinta">También puedes arrastrarla hasta aquí</span>
            </button>
          )}
          {arrastrando && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center bg-violeta/85 text-3xl font-bold text-white">Suéltala aquí</div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <div role="group" aria-label="Modo de vista" className="flex rounded-full bg-lila p-1">
            {[
              [false, "Editar"],
              [true, "Ver resultado"],
            ].map(([v, t]) => (
              <button
                key={String(t)}
                type="button"
                aria-pressed={resultado === v}
                onClick={() => setResultado(Boolean(v))}
                className="min-h-11 rounded-full px-5 font-semibold aria-pressed:bg-white"
              >
                {t}
              </button>
            ))}
          </div>
          <button type="button" disabled={!pasado.length} onClick={deshacer} className="min-h-11 rounded-full px-4 font-semibold hover:bg-lila disabled:opacity-45">
            Deshacer
          </button>
          <button type="button" disabled={!capas.length} onClick={descargar} className="min-h-11 rounded-full px-4 font-semibold hover:bg-lila disabled:opacity-45">
            Descargar mockup
          </button>
        </div>
      </section>

      <section aria-label="Herramientas" className="grid min-w-0 grid-cols-1 content-start gap-7 rounded-[32px] bg-white p-5 sm:p-7">
        <fieldset>
          <legend className="mb-2 font-semibold">Producto</legend>
          <div className="grid grid-cols-2 gap-2">
            {PRODUCTOS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === productoId}
                onClick={async () => {
                  const ajustadas = await Promise.all(capas.map((c) => ajustarAlArea(c, p.area).catch(() => c)));
                  setCapas(ajustadas);
                  setProductoId(p.id);
                  setResultado(false);
                }}
                className="overflow-hidden rounded-2xl border-2 border-transparent bg-lila-claro text-sm font-semibold hover:bg-lila aria-pressed:border-violeta"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/mockups/${p.id}-base.jpg`} alt="" className="aspect-[4/3] w-full object-cover" />
                <span className="block py-2">{p.nombre}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <Paleta colores={COLORES} valor={color} onCambio={setColor} />

        <div className="grid gap-3">
          <h2 className="text-xl">Tu diseño</h2>
          <input
            ref={archivo}
            id="archivo"
            type="file"
            accept="image/*,.svg"
            className="sr-only"
            tabIndex={-1}
            aria-label="Subir imagen o SVG"
            onChange={(e) => {
              void subir(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => archivo.current?.click()} className="boton boton-borde px-3">Subir imagen</button>
            <button
              type="button"
              className="boton boton-borde px-3"
              onClick={() =>
                agregar({
                  id: nuevoId(), tipo: "texto", texto: "Tu frase", x: 0.5, y: capas.length ? 0.86 : 0.5, ancho: 0.6, rot: 0,
                  color: color === "noche" || color === "violeta" ? "#ffffff" : "#2b0936", fuente: "bricolage",
                })
              }
            >
              Agregar texto
            </button>
          </div>
          <p className="text-sm text-tinta">SVG, PNG, JPG o WebP de hasta {MAX_MB} MB.</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Dibujos de ejemplo">
            {EJEMPLOS.map((e) => (
              <button key={e.id} type="button" aria-label={`Usar ejemplo: ${e.nombre}`} onClick={async () => agregar(await ajustarAlArea(capaEjemplo(e.id, 0.7, nuevoId()), producto.area))} className="size-12 rounded-xl bg-lila-claro p-2 hover:bg-lila">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/ejemplos/${e.id}.svg`} alt="" className="size-full" />
              </button>
            ))}
          </div>
        </div>

        {capas.length > 0 && (
          <ul className="grid grid-cols-1 gap-2" aria-label="Elementos del diseño">
            {capas.map((c) => (
              <li key={c.id} className={`rounded-2xl ${c.id === activa ? "bg-lila" : "bg-lila-claro"}`}>
                <div className="flex items-center">
                  <button
                    type="button"
                    aria-expanded={c.id === activa}
                    onClick={() => {
                      setActiva(c.id === activa ? null : c.id);
                      setResultado(false);
                    }}
                    className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 text-left font-medium"
                  >
                    <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-white font-bold">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {c.src ? <img src={c.src} alt="" className="size-full object-contain" /> : "T"}
                    </span>
                    <span className="truncate">{c.tipo === "texto" ? c.texto || "Texto vacío" : c.nombre}</span>
                  </button>
                  <button type="button" aria-label={`Eliminar ${c.tipo === "texto" ? c.texto : c.nombre}`} onClick={() => quitar(c.id)} className="grid size-12 place-items-center rounded-2xl hover:text-error">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
                    </svg>
                  </button>
                </div>
                {c === capa && <Ajustes capa={c} ancho={producto.area.w} onInicio={recordar} onCambio={(x) => cambiar(c.id, x)} />}
              </li>
            ))}
          </ul>
        )}

        <div className="grid gap-3 border-t border-linea pt-6">
          <p className="text-lg">
            {demo.plan && restantes > 0 ? (
              <><strong>Incluido en tu membresía.</strong> Te {restantes === 1 ? "queda" : "quedan"} {plural(restantes, "impresión", "impresiones")} este mes.</>
            ) : (
              <><strong>{pesos(config.precioImpresion)}</strong> por mandarlo a hacer. {demo.plan ? "Ya usaste tus impresiones del mes." : "El diseño es gratis."}</>
            )}
          </p>
          {aviso && (
            <p role={aviso.tipo === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 font-medium ${aviso.tipo === "error" ? "bg-error text-white" : "bg-lila"}`}>
              {aviso.texto}{" "}
              {aviso.enlace && <Link href="/mi-cuenta" className="underline">Ver en mi cuenta</Link>}
            </p>
          )}
          <button
            type="button"
            className="boton boton-lleno text-lg"
            onClick={async () => {
              const d = await guardar();
              if (!d) return;
              setAviso(null);
              setParaPedir(d);
              setVentana("pedido");
            }}
          >
            Mandar a imprimir
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="boton boton-borde px-3" onClick={async () => (await guardar()) && setAviso({ tipo: "ok", texto: "Diseño guardado.", enlace: true })}>
              Guardar diseño
            </button>
            <button type="button" disabled={!capas.length} className="boton px-3 hover:bg-lila-claro" onClick={() => setVentana("nuevo")}>
              Empezar de cero
            </button>
          </div>
        </div>
      </section>

      {ventana === "pedido" && paraPedir && <PedidoDialogo diseno={paraPedir} onCerrar={() => setVentana(null)} />}
      {ventana === "limite" && (
        <Dialogo titulo="Ya usaste tu diseño gratis" onCerrar={() => setVentana(null)}>
          <p className="text-lg text-tinta">
            Con una membresía diseñas sin límite y tienes impresiones incluidas cada mes. Lo que llevas aquí queda guardado mientras te unes.
          </p>
          <div className="grid gap-2">
            {config.planes.map((p) => (
              <Link key={p.id} href={`/suscribirse?plan=${p.id}&volver=disenar`} onClick={() => setVentana(null)} className="flex items-center justify-between gap-4 rounded-2xl bg-lila-claro px-5 py-4 hover:bg-lila">
                <span><strong className="block text-lg">{p.nombre}</strong>{plural(p.impresiones, "impresión", "impresiones")} al mes</span>
                <strong className="text-lg">{pesos(p.precio)}</strong>
              </Link>
            ))}
          </div>
        </Dialogo>
      )}
      {ventana === "nuevo" && (
        <Dialogo titulo="¿Empezar de cero?" onCerrar={() => setVentana(null)}>
          <p className="text-lg text-tinta">Se vacía el editor. Los diseños que ya guardaste siguen en tu cuenta.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="boton boton-lleno" onClick={() => void empezarDeCero()}>Vaciar el editor</button>
            <button type="button" className="boton boton-borde" onClick={() => setVentana(null)}>Seguir con este</button>
          </div>
        </Dialogo>
      )}
    </div>
  );
}

function Ajustes({ capa, ancho, onInicio, onCambio }: { capa: Capa; ancho: number; onInicio: () => void; onCambio: (c: Partial<Capa>) => void }) {
  const q = calidad(capa, { w: ancho });
  const rango = (id: string, nombre: string, valor: number, min: number, max: number, unidad: string, set: (v: number) => void) => (
    <label htmlFor={id} className="grid gap-1 font-medium">
      <span className="flex justify-between"><span>{nombre}</span><span>{valor}{unidad}</span></span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={valor}
        onPointerDown={onInicio}
        onKeyDown={(e) => !e.repeat && e.key.startsWith("Arrow") && onInicio()}
        onChange={(e) => set(Number(e.target.value))}
        className="h-8 w-full accent-violeta"
      />
    </label>
  );
  return (
    <div className="grid gap-4 px-4 pb-5 pt-1">
      {capa.tipo === "texto" && (
        <>
          <label className="grid gap-1 font-medium">
            Texto
            <textarea rows={2} maxLength={120} value={capa.texto} onFocus={onInicio} onChange={(e) => onCambio({ texto: e.target.value })} className="campo" />
          </label>
          <div role="group" aria-label="Tipo de letra" className="grid grid-cols-2 gap-2">
            {FUENTES.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={capa.fuente === f.id}
                onClick={() => { onInicio(); onCambio({ fuente: f.id }); }}
                style={{ fontFamily: `var(${f.variable})`, fontWeight: f.peso }}
                className="min-h-11 rounded-xl border-2 border-transparent bg-white px-2 text-lg aria-pressed:border-violeta"
              >
                {f.nombre}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Color del texto" className="flex flex-wrap gap-2">
            {COLORES_TEXTO.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                aria-pressed={capa.color === c}
                onClick={() => { onInicio(); onCambio({ color: c }); }}
                style={{ backgroundColor: c }}
                className="size-10 rounded-full border border-noche/25 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-violeta"
              />
            ))}
          </div>
        </>
      )}
      {rango("tamano", "Tamaño", Math.round(capa.ancho * 100), 5, 200, " %", (v) => onCambio({ ancho: v / 100 }))}
      {rango("giro", "Giro", Math.round(capa.rot), -180, 180, "°", (v) => onCambio({ rot: v }))}
      <button type="button" className="min-h-11 rounded-full bg-white font-semibold" onClick={() => { onInicio(); onCambio({ x: 0.5, y: 0.5, rot: 0 }); }}>
        Centrar
      </button>
      {capa.tipo === "imagen" && !capa.vector && (
        <label className="flex min-h-11 items-center gap-3 font-medium">
          <input type="checkbox" checked={capa.sinFondo ?? false} onChange={(e) => { onInicio(); onCambio({ sinFondo: e.target.checked }); }} className="size-5 accent-violeta" />
          Quitar el fondo blanco
        </label>
      )}
      {capa.tipo === "imagen" && (
        <p className={`flex items-start gap-2 text-sm font-medium ${q.nivel === "baja" ? "text-error" : ""}`}>
          <span aria-hidden="true" className={`mt-1.5 size-2.5 shrink-0 rounded-full ${q.nivel === "buena" ? "bg-violeta" : q.nivel === "media" ? "bg-sol" : "bg-error"}`} />
          {q.texto}
        </p>
      )}
    </div>
  );
}

/** Área de impresión, selección y arrastre, dibujadas sobre la perspectiva del producto. */
function Guias({
  productoId, capas, activa, onActiva, onInicio, onCambio, onQuitar,
}: {
  productoId: ProductoId;
  capas: Capa[];
  activa: string | null;
  onActiva: (id: string | null) => void;
  onInicio: () => void;
  onCambio: (id: string, c: Partial<Capa>) => void;
  onQuitar: (id: string) => void;
}) {
  const producto = productoDe(productoId);
  const mapa = useMemo(() => mapaDe(producto.superficie), [producto]);
  const [cajas, setCajas] = useState<Record<string, Punto[]>>({});
  const gesto = useRef<{ tipo: "mover" | "escalar"; id: string; uv: Punto; capa: Capa; movido: boolean } | null>(null);

  useEffect(() => {
    let vigente = true;
    Promise.all(capas.map(async (c) => [c.id, await esquinas(c, producto.area)] as const))
      .then((r) => vigente && setCajas(Object.fromEntries(r)))
      .catch(() => null);
    return () => {
      vigente = false;
    };
  }, [capas, producto]);

  /** Une los puntos siguiendo la curva del producto. */
  const trazo = (ps: Punto[]) =>
    ps
      .flatMap((a, i) => {
        const b = ps[(i + 1) % ps.length];
        return Array.from({ length: 12 }, (_, k) => mapa.xy(a[0] + ((b[0] - a[0]) * k) / 12, a[1] + ((b[1] - a[1]) * k) / 12));
      })
      .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" ");

  const puntero = (e: React.PointerEvent<SVGElement>): Punto => {
    const svg = (e.currentTarget.ownerSVGElement ?? e.currentTarget) as SVGSVGElement;
    const r = svg.getBoundingClientRect();
    return mapa.uv(((e.clientX - r.left) / r.width) * LADO, ((e.clientY - r.top) / r.height) * LADO);
  };

  const tomar = (tipo: "mover" | "escalar", c: Capa) => (e: React.PointerEvent<SVGElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    gesto.current = { tipo, id: c.id, uv: puntero(e), capa: c, movido: false };
    onActiva(c.id);
  };

  const mover = (e: React.PointerEvent<SVGElement>) => {
    const g = gesto.current;
    if (!g) return;
    const [u, v] = puntero(e);
    if (!Number.isFinite(u + v)) return;
    if (!g.movido) {
      if (Math.hypot(u - g.uv[0], v - g.uv[1]) < 0.004) return;
      g.movido = true;
      onInicio();
    }
    const { capa } = g;
    if (g.tipo === "mover") {
      let x = capa.x + u - g.uv[0];
      let y = capa.y + v - g.uv[1];
      if (Math.abs(x - 0.5) < 0.015) x = 0.5;
      if (Math.abs(y - 0.5) < 0.015) y = 0.5;
      onCambio(g.id, { x: limitar(x, 0, 1), y: limitar(y, 0, 1) });
    } else {
      const { w, h } = producto.area;
      const polar = (p: Punto) => [Math.hypot((p[0] - capa.x) * w, (p[1] - capa.y) * h), Math.atan2((p[1] - capa.y) * h, (p[0] - capa.x) * w)];
      const [d0, a0] = polar(g.uv);
      const [d1, a1] = polar([u, v]);
      let rot = capa.rot + ((a1 - a0) * 180) / Math.PI;
      rot = ((rot + 540) % 360) - 180;
      const recto = Math.round(rot / 90) * 90;
      if (Math.abs(rot - recto) < 4) rot = recto;
      onCambio(g.id, { ancho: limitar((capa.ancho * d1) / Math.max(d0, 0.01), 0.05, 2), rot });
    }
  };
  const soltar = () => {
    gesto.current = null;
  };

  const teclado = (c: Capa) => (e: React.KeyboardEvent) => {
    const paso = e.shiftKey ? 0.05 : 0.01;
    const d = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[e.key];
    if (d) {
      e.preventDefault();
      if (!e.repeat) onInicio();
      onCambio(c.id, { x: limitar(c.x + d[0], 0, 1), y: limitar(c.y + d[1], 0, 1) });
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onQuitar(c.id);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onActiva(c.id);
    }
  };

  const area = trazo([[0, 0], [1, 0], [1, 1], [0, 1]]);
  return (
    <svg viewBox={`0 0 ${LADO} ${LADO}`} className="absolute inset-0 size-full select-none" onPointerDown={() => onActiva(null)}>
      <polygon points={area} fill="none" stroke="#fff" strokeWidth="6" opacity=".7" />
      <polygon points={area} fill="none" stroke="#7a2ff0" strokeWidth="2.5" strokeDasharray="12 9" />
      {capas.map((c) => {
        const caja = cajas[c.id];
        if (!caja) return null;
        const sel = c.id === activa;
        const [hx, hy] = mapa.xy(...caja[2]);
        return (
          <g key={c.id}>
            <polygon
              points={trazo(caja)}
              fill="transparent"
              stroke={sel ? "#7a2ff0" : "transparent"}
              strokeWidth="4"
              tabIndex={0}
              role="button"
              aria-label={`Mover ${c.tipo === "texto" ? c.texto : c.nombre}. Usa las flechas.`}
              className="cursor-move touch-none outline-none focus-visible:stroke-noche"
              onPointerDown={tomar("mover", c)}
              onPointerMove={mover}
              onPointerUp={soltar}
              onPointerCancel={soltar}
              onKeyDown={teclado(c)}
            />
            {sel && (
              <g className="cursor-nwse-resize touch-none" onPointerDown={tomar("escalar", c)} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
                <circle cx={hx} cy={hy} r="44" fill="transparent" />
                <circle cx={hx} cy={hy} r="17" fill="#fff" stroke="#7a2ff0" strokeWidth="6" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
