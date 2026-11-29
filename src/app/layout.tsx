import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { buildMetadata } from "@/lib/seo";

/* Two families, self-hosted by next/font: Geist for everything from body to
   the giant hero words, Geist Mono for the bracketed labels. */
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = buildMetadata();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050505",
  colorScheme: "dark",
};

/* `js` enables scroll-reveal CSS before first paint; a 4s watchdog removes it
   if the client island never boots, so content can't stay hidden. */
const BOOT_SCRIPT = `(function(d){d.classList.add("js");setTimeout(function(){if(!d.hasAttribute("data-enhanced"))d.classList.remove("js")},4000)})(document.documentElement)`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      // Tells Next to jump (not glide) on route changes; anchors still scroll smoothly.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-bg text-fg antialiased">{children}</body>
    </html>
  );
}
