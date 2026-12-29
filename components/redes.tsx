import { enlaceWhatsapp, type SiteConfig } from "@/lib/config";
import { IconoRed } from "./iconos";

export function redesDe(config: SiteConfig) {
  return [
    { id: "instagram", nombre: "Instagram", url: config.instagram },
    { id: "facebook", nombre: "Facebook", url: config.facebook },
    { id: "whatsapp", nombre: "WhatsApp", url: enlaceWhatsapp(config) },
    { id: "tiktok", nombre: "TikTok", url: config.tiktok },
  ].filter((r) => r.url) as { id: "instagram" | "facebook" | "whatsapp" | "tiktok"; nombre: string; url: string }[];
}

export function RedesIconos({ config }: { config: SiteConfig }) {
  return (
    <ul className="flex gap-2">
      {redesDe(config).map((r) => (
        <li key={r.id}>
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={r.nombre}
            className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white hover:text-noche"
          >
            <IconoRed red={r.id} className="size-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
