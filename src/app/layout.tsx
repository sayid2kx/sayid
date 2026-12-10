import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sarowar Jahan Sayid - Hardware Business Owner | Shahin Machinery",
  description:
    "Computer Science graduate and entrepreneur running Shahin Machinery and Hardware Store in Mymensingh, Bangladesh. Quality machinery, cycle parts, and general hardware supplies.",
  keywords: [
    "Hardware Store",
    "Machinery",
    "Cycle Parts",
    "Business",
    "Entrepreneur",
    "Mymensingh",
    "Bangladesh",
    "Shahin Machinery",
  ],
  authors: [{ name: "Sarowar Jahan Sayid" }],
  openGraph: {
    title: "Sarowar Jahan Sayid - Hardware Business Owner | Shahin Machinery",
    description:
      "Computer Science graduate turned entrepreneur managing Shahin Machinery and Hardware Store in Mymensingh.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sarowar Jahan Sayid - Hardware Business Owner",
    description:
      "Managing Shahin Machinery and Hardware Store in Mymensingh, Bangladesh",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light" />
        <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
      </head>
      <body
        suppressHydrationWarning
        className={`${inter.variable} ${jetbrains.variable} min-h-full flex flex-col bg-background text-foreground antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
