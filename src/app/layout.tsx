import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Contrabaixo Studio • Ensino & Gestão",
  description:
    "Sistema modular para aulas particulares de contrabaixo: cursos, avaliações objetivas, agenda, reposições e controle financeiro.",
  appleWebApp: {
    capable: true,
    title: "Contrabaixo Studio",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F2F7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-canvas font-sans text-label antialiased">
        {children}
      </body>
    </html>
  );
}
