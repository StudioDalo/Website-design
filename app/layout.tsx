import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getContent } from "@/lib/content";
import { SiteProvider } from "@/components/site-provider";
import { pageMetadata } from "@/lib/seo";
import "./globals.css";
import "./refinements.css";
import "./upgrade.css";
import "./editorial.css";
const editorial = localFont({
  src: "../assets/fonts/InterVariable.woff2",
  variable: "--font-editorial",
  display: "swap",
  weight: "100 900",
});
export async function generateMetadata(): Promise<Metadata> {
  const { projects, settings } = await getContent();
  return pageMetadata(
    settings,
    undefined,
    projects.some((p) => !p.placeholder),
  );
}
export const viewport: Viewport = {
  themeColor: "#f1f0e8",
  width: "device-width",
  initialScale: 1,
};
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { settings, projects } = await getContent();
  return (
    <html
      lang="en"
      data-text-size={settings.appearance.textSize}
      className={editorial.variable}
    >
      <body id="top">
        <SiteProvider settings={settings}>
          <Header count={projects.length} />
          {children}
          <Footer images={projects.filter(p => !p.placeholder).slice(0, 4).map(p => p.hero)} demonstration={projects.some(p => p.placeholder)} />
        </SiteProvider>
      </body>
    </html>
  );
}
