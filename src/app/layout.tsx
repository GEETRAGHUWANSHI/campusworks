import type { Metadata } from "next";
import { Inter, Fira_Code } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Providers } from "@/components/providers/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXTAUTH_URL ?? "https://campusworks.vercel.app"
  ),
  title: {
    default: "CampusWorks – Student Freelancer Marketplace",
    template: "%s | CampusWorks",
  },
  description:
    "The premier platform for students to offer services, collaborate in real-time, and build their portfolios. Find coding, design, writing, and more from talented peers.",
  keywords: [
    "student freelancer",
    "campus marketplace",
    "student gigs",
    "peer collaboration",
    "hire students",
    "student services",
    "freelance for students",
  ],
  authors: [{ name: "CampusWorks Team" }],
  creator: "CampusWorks",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    title: "CampusWorks – Student Freelancer Marketplace",
    description: "Where students hire students. AI-powered collaboration.",
    url: "https://campusworks.vercel.app",
    siteName: "CampusWorks",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "CampusWorks – Student Freelancer Marketplace",
    description: "Where students hire students. AI-powered collaboration.",
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${firaCode.variable} dark`}>
      <body className="font-sans bg-background text-text-primary antialiased">
        <Providers>
          <div className="relative min-h-screen flex flex-col">
            {/* Global background decorations */}
            <div className="fixed inset-0 bg-gradient-hero pointer-events-none" />
            <div className="fixed inset-0 bg-grid opacity-100 pointer-events-none" />

            <Navbar />
            <main className="flex-1 relative z-10">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
