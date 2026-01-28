import type { Metadata } from "next";
import { Inter, DM_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { ConfigProvider } from "@/contexts/ConfigContext";
import { LocaleProvider } from "@/contexts/LocaleContext";
import { GameProvider } from "@/contexts/GameContext";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument-serif",
});

export const metadata: Metadata = {
  title: "Nightfall AI Arena",
  description: "Watch LLM agents play social deduction games",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full ${inter.variable} ${dmMono.variable} ${instrumentSerif.variable}`}
    >
      <body className="h-full font-body bg-[var(--bg-page)] text-[var(--text-primary)]">
        <ConfigProvider>
          <LocaleProvider>
            <GameProvider>{children}</GameProvider>
          </LocaleProvider>
        </ConfigProvider>
      </body>
    </html>
  );
}
