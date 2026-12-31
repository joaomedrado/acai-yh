import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Baloo_2 } from "next/font/google";
import { ToastProvider } from "@/ui/components/toast/Toast";
import "./globals.css";

// Cada fonte vira uma variável CSS, ligada ao tema em app/globals.css.
const baloo = Baloo_2({
  subsets: ["latin"],
  variable: "--font-baloo",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Açaí YH",
  description: "Sistema de estudo de uma sorveteria de açaí",
};

export const viewport: Viewport = { viewportFit: "cover" };

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="pt-BR" className={`${baloo.variable} ${atkinson.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
};

export default RootLayout;
