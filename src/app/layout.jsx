import { Press_Start_2P, VT323 } from "next/font/google";
import Script from "next/script";
import BackgroundFX from "@/components/ui/BackgroundFX";
import MainNav from "@/components/ui/MainNav";
import Noise from "@/components/ui/Noise";
import TargetCursor from "@/components/ui/TargetCursor";
import Toaster from "@/components/ui/Toaster";
import "./globals.css";

const pressStart = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pixel",
});

const vt323 = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-body",
});

export const metadata = {
  title: "Game",
  description: "Pixel-style web game foundation UI",
  icons: {
    icon: "/Asteroid.webp",
    shortcut: "/Asteroid.webp",
    apple: "/Asteroid.webp",
  },
};

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
      </head>
      <body className={`${pressStart.variable} ${vt323.variable}`}>
        <BackgroundFX />
        <Noise patternAlpha={14} patternRefreshInterval={3} />
        <TargetCursor
          targetSelector={'a, button:not(.shooter-arena), [role="button"], input, select, textarea'}
          spinDuration={1.6}
          hoverDuration={0.14}
        />
        <div className="app-root">
          <MainNav />
          <main className="page-wrap">{children}</main>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
