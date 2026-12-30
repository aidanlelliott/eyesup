import { Jura, Figtree, Geist_Mono } from "next/font/google";
import { GlobeProvider } from "@/features/globe/Globe";
import "../styles/tokens.css";

const display = Jura({
  subsets: ["latin"], variable: "--font-jura",
  weight: "300"
});
const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="bg-bg font-sans text-4 antialiased"><GlobeProvider>{children}</GlobeProvider></body>
    </html>
  );
}
