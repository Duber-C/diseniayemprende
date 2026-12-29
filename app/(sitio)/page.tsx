import Image from "next/image";
import Link from "next/link";
import { Galeria } from "@/components/galeria";
import { IconoRed } from "@/components/iconos";
import { Planes } from "@/components/planes";
import { PruebaRapida } from "@/components/prueba-rapida";
import { redesDe } from "@/components/redes";
import { PRODUCTOS } from "@/lib/products";
import { leerConfigPublica } from "@/lib/settings";

const PASOS = [
  ["Elige tu producto", "Selecciona el artículo que deseas personalizar desde nuestra selección de mugs, camisetas y más."],
  ["Sube tu diseño", "Usa tu fotografía, imagen, SVG o frase y acomódala en el editor hasta que te guste el resultado."],
  ["Personalizamos", "Preparamos tu diseño con la máxima calidad para convertirlo en un producto especial y único."],
  ["Disfruta tu creación", "Recibe un producto original, elaborado con tu toque personal y listo para regalar o usar."],
];

export default async function Inicio() {
  const config = await leerConfigPublica();
  return (
    <main>
      <section className="relative isolate grid min-h-[min(780px,calc(100svh-72px))] place-items-center overflow-hidden bg-[#e4e1de]">
        <Image src="/fotos/portada.webp" alt="" fill preload sizes="100vw" className="-z-10 object-cover object-[50%_60%]" />
        <div className="contenedor grid justify-items-center gap-6 pb-40 pt-16 text-center">
          <h1 className="text-[clamp(3rem,10.5vw,8.5rem)] font-extrabold uppercase leading-[0.88]">
            Diseña y<br />emprende
          </h1>
          <p className="text-xl font-medium sm:text-2xl">¡Tus ideas, nuestros diseños, productos únicos!</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/disenar" className="boton boton-lleno text-lg">Personaliza el tuyo gratis</Link>
            <Link href="/#productos" className="boton boton-borde text-lg">Explorar productos</Link>
          </div>
        </div>
      </section>

      <section className="contenedor grid items-center gap-10 py-16 md:grid-cols-2 md:gap-16 lg:py-24">
        <div className="grid gap-6">
          <h2 className="text-4xl sm:text-6xl">Créate con nosotros</h2>
          <p className="max-w-[56ch] text-lg leading-relaxed text-tinta">
            En Diseña y Emprende, transformamos tus ideas en piezas únicas. Creemos en la originalidad y la creatividad como
            protagonistas de cada diseño personalizado. Nos dedicamos a dar vida a tus frases, dibujos y fotos, permitiéndote crear
            regalos especiales que cuentan tu historia de forma única.
          </p>
        </div>
        <Image
          src="/fotos/estudio.webp"
          alt="Escritorio con un computador que muestra un mug personalizado"
          width={900}
          height={900}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="aspect-[5/4] w-full rounded-[36px] object-cover"
        />
      </section>

      <section id="productos" className="contenedor pb-16 lg:pb-24">
        <h2 className="mb-10 text-4xl sm:text-5xl">Nuestros productos</h2>
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTOS.map((p) => (
            <li key={p.id} className="group relative flex flex-col">
              <Image
                src={`/fotos/${p.id}.webp`}
                alt=""
                width={900}
                height={900}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="aspect-square w-full rounded-[36px] object-cover"
              />
              <h3 className="mt-5 text-2xl">{p.titulo}</h3>
              <p className="mb-4 mt-2 flex-1 text-tinta">{p.texto}</p>
              <Link
                href={`/disenar?producto=${p.id}`}
                aria-label={`Quiero personalizar: ${p.titulo}`}
                className="boton boton-borde w-full after:absolute after:inset-0 group-hover:bg-violeta group-hover:text-white"
              >
                Quiero personalizar
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="como-funciona" className="bg-noche text-white">
        <div className="contenedor py-16 lg:py-24">
          <h2 className="mb-10 text-4xl sm:text-6xl">¿Cómo funciona?</h2>
          <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {PASOS.map(([t, d], i) => (
              <li key={t}>
                <span aria-hidden="true" className="font-titulo text-7xl font-extrabold leading-none text-sol">{i + 1}</span>
                <h3 className="mb-2 mt-4 text-2xl">{t}</h3>
                <p className="text-lila">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <PruebaRapida />
      <Planes config={config} />
      <Galeria />

      <section className="bg-violeta text-white">
        <div className="contenedor grid justify-items-start gap-6 py-16 lg:py-24">
          <h2 className="max-w-[14ch] text-5xl sm:text-7xl">¡Tu creatividad sin límites!</h2>
          <p className="max-w-[58ch] text-lg">
            ¿Tienes una idea en mente? Queremos ayudarte a convertirla en realidad. Elige el producto, comparte tu diseño y nosotros
            nos encargamos de darle vida.
          </p>
          <Link href="/disenar" className="boton bg-white text-lg text-violeta-oscuro hover:bg-lila">Empezar mi diseño</Link>
        </div>
      </section>

      <section id="encuesta" className="bg-sol">
        <div className="contenedor flex flex-wrap items-center justify-between gap-8 py-14 lg:py-16">
          <div className="max-w-2xl">
            <h2 className="text-4xl sm:text-5xl">Ayúdanos a crear tu suscripción ideal</h2>
            <p className="mt-4 text-lg">
              Cuéntanos tus gustos, preferencias y presupuesto. Tus respuestas nos ayudan a ajustar la membresía a lo que necesitas.
            </p>
          </div>
          <a href={config.encuestaUrl} target="_blank" rel="noopener noreferrer" className="boton bg-noche text-lg text-white hover:bg-tinta">
            Responder la encuesta
            <span className="sr-only">(abre Google Forms en otra pestaña)</span>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 16L17 7M9 7h8v8" />
            </svg>
          </a>
        </div>
      </section>

      <section className="contenedor grid gap-8 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
        <div>
          <h2 className="text-4xl sm:text-5xl">¡Síguenos y comparte!</h2>
          <p className="mt-4 max-w-[50ch] text-lg text-tinta">
            Conoce nuestros diseños, descubre nuevas ideas y mantente al día con nuestras creaciones.
          </p>
        </div>
        <ul className="grid gap-3">
          {redesDe(config).map((r) => (
            <li key={r.id}>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl bg-lila-claro px-6 py-4 text-xl font-semibold hover:bg-lila"
              >
                <IconoRed red={r.id} className="size-7 text-violeta" />
                {r.nombre}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
