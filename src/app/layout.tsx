import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "@/providers/convex-provider";
import Navigation from "@/components/navigation";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "OpenClaw Command Center",
  description: "Mission control dashboard for OpenClaw AI agent system",
  viewport: "width=device-width, initial-scale=1",
  robots: "noindex, nofollow",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${inter.variable}`}>
      <body className={`${inter.className} antialiased`}>
        <ConvexClientProvider>
          <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] via-[#1a1a2e] to-[#16213e]">
            <Navigation />
            <main className="pt-16">
              {children}
            </main>
          </div>
        </ConvexClientProvider>
      </body>
    </html>
  );
}