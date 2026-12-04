import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted", display: "swap" });

const description =
  "Book a weekday car service at ProTeam Autoworks, the student-run workshop at Block G2, FKMP, UTHM, and follow the repair online.";

export const metadata: Metadata = {
  // Netlify sets URL to the site's main address.
  metadataBase: new URL(process.env.URL ?? "http://localhost:3000"),
  title: { default: "ProTeam Autoworks UTHM: car servicing at Block G2, FKMP", template: "%s | ProTeam Autoworks UTHM" },
  description,
  openGraph: { type: "website", images: [{ url: "/images/workshop-hero.jpg", width: 2400, height: 1600, alt: "Car raised in a workshop bay" }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b0e26" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={schibsted.variable}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
