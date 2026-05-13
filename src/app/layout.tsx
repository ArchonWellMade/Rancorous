import type { Metadata } from "next";
import { Playfair_Display, Montserrat, Cormorant_Garamond, UnifrakturMaguntia } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Toaster } from "sonner";
import { getCurrentUser } from "@/lib/auth";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400","500","600","700"], variable: "--font-cormorant", display: "swap" });
const unifraktur = UnifrakturMaguntia({ subsets: ["latin"], weight: "400", variable: "--font-unifraktur", display: "swap" });

export const metadata: Metadata = {
  title: "RANCOROUS | Luxury Wellness Solutions",
  description: "Premium Nepali wellness products and traditional remedies",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable} ${cormorant.variable} ${unifraktur.variable}`}>
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body className="min-h-screen flex flex-col bg-black text-lightgray animate-fade-in-body">
        <SiteHeader user={user} />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <Toaster position="bottom-right" theme="dark" toastOptions={{ style: { background: "#1a1a1a", border: "1px solid #d4af3733", color: "#e0e0e0" } }} />
      </body>
    </html>
  );
}
