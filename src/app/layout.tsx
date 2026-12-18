import type { Metadata } from "next";
import { Inter, DM_Serif_Display, Caveat } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { siteOrigin } from "@/lib/seo/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

const caveat = Caveat({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: "Reaction Videos to Scale a SaaS to $20k — Tikreels",
  description: "Post reaction videos for your SaaS, website, or app. Add your offer and export an MP4. Lifetime is $149.99. Monthly is $50. For a path to $20k a month.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${inter.variable} ${dmSerif.variable} ${caveat.variable}`}>
        <body className="font-sans antialiased">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
