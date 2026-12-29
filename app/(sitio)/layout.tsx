import { ConfigProvider } from "@/components/config";
import { Encabezado } from "@/components/encabezado";
import { Pie } from "@/components/pie";
import { leerConfigPublica } from "@/lib/settings";

export default async function SitioLayout({ children }: { children: React.ReactNode }) {
  const config = await leerConfigPublica();
  return (
    <ConfigProvider config={config}>
      <Encabezado />
      {children}
      <Pie config={config} />
    </ConfigProvider>
  );
}
