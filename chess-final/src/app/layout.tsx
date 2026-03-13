import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { ThemeProvider } from "@/lib/theme-context";
import { Toaster } from "react-hot-toast";

const playfair = Playfair_Display({ subsets:["latin","cyrillic"], variable:"--font-playfair", display:"swap" });
const dmSans = DM_Sans({ subsets:["latin"], variable:"--font-dm-sans", display:"swap" });

export const metadata: Metadata = {
  title:"Ход Конём — Школа Шахмат Казахстан",
  description:"13 лет опыта, 18 филиалов, 14 000+ выпускников. Астана, Костанай, Кокшетау.",
};

export default function RootLayout({ children }:{ children:React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={`${playfair.variable} ${dmSans.variable}`} suppressHydrationWarning>
        <ThemeProvider><AuthProvider>
          {children}
          <Toaster position="top-right" toastOptions={{
            style:{borderRadius:"12px",background:"var(--bg-card)",color:"var(--text-primary)",border:"1px solid var(--border)"},
            success:{style:{background:"#10b981",color:"white",border:"none"}},
            error:{style:{background:"#ef4444",color:"white",border:"none"}},
          }}/>
        </AuthProvider></ThemeProvider>
      </body>
    </html>
  );
}
