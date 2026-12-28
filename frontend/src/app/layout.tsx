import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import AuthGate from "@/components/AuthGate";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LoanSense by Adwizr | Know your loan chances before you apply",
  description: "Check your loan eligibility, monthly EMI and get plain-English tips.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${manrope.variable} antialiased`}>
      <body>
        <Header />
        <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-20 sm:px-6">
          <AuthGate>{children}</AuthGate>
        </main>
        <Footer />
      </body>
    </html>
  );
}
