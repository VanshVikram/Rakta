import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ClientRootProviders } from "@/components/providers/ClientRootProviders";


const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Rakta | District Blood Supply Intelligence",
  description: "Rakta forecasts district demand and helps hospital admins coordinate inventory and transfers—before shortages hit. Pilot: Bengaluru & Mangaluru.",
  keywords: ["blood bank", "blood supply", "hospital", "India", "Bengaluru", "Mangaluru", "ABDM"],
  authors: [{ name: "Rakta Team" }],
  openGraph: {
    title: "Rakta",
    description: "Real-time district blood supply intelligence for hospitals.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <ClientRootProviders>{children}</ClientRootProviders>
      </body>
    </html>
  );
}