# Diseña y Emprende

Sitio con editor de productos personalizados, membresías de demostración y administración de enlaces y precios. Next.js, Supabase y Vercel.

## Desarrollo

```bash
npm install
cp .env.example .env.local   # pon al menos ADMIN_PASSWORD
npm run dev
```

Sin Supabase, la configuración, la encuesta y sus respuestas se guardan en `.data/` (solo local).

## Publicar

1. Crea un proyecto en Supabase y ejecuta, en orden, los archivos de `supabase/migrations` en el SQL Editor.
2. Importa el repositorio en Vercel y agrega estas variables: `ADMIN_PASSWORD`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`.
   Márcalas como *Sensitive* y vuelve a desplegar si las cambias.
3. Entra a `/admin` y completa Instagram, Facebook, WhatsApp y precios.

## Qué es real y qué es simulado

| Parte | Estado |
| --- | --- |
| Editor, subida de imágenes y mockup | Real. Todo ocurre en el navegador; las imágenes no se suben a ningún servidor |
| Enlaces y precios desde `/admin` | Real, en Supabase |
| Encuesta (`/encuesta`), sus preguntas (`/admin/encuesta`) y respuestas (`/admin/encuesta/respuestas`) | Real, en Supabase |
| Membresía, pagos, pedidos y sus estados | Simulado, en `localStorage` e IndexedDB (`lib/demo-store.ts`) |

## Dónde está cada cosa

- `lib/products.ts`: productos, colores y área imprimible sobre cada foto.
- `lib/mockup.ts`: motor que imprime el diseño siguiendo la curva y las sombras del producto.
- `lib/config.ts`: valores iniciales y validación de lo que se edita en `/admin`.
- `lib/encuesta.ts`: preguntas iniciales y validación de la encuesta.
- `lib/ideas.ts`: ideas de la sección "Inspírate"; cada una se abre en el editor.
- `public/mockups`: foto base y mapa de sombras de cada producto (1000 × 1000).
