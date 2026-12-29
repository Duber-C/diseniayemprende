import type { Metadata, Viewport } from "next";
import { Anton, Bricolage_Grotesque, DM_Sans, Pacifico } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const dm = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
// Solo se descargan cuando alguien las usa en el editor.
const pacifico = Pacifico({ subsets: ["latin"], weight: "400", variable: "--font-pacifico", preload: false });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", preload: false });

export const metadata: Metadata = {
  title: { default: "Diseña y Emprende", template: "%s | Diseña y Emprende" },
  description:
    "Sube tu foto o SVG, mira cómo queda en mugs, camisetas, termos y más, y mándalo a imprimir. Tu primer diseño es gratis.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={`${bricolage.variable} ${dm.variable} ${pacifico.variable} ${anton.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
