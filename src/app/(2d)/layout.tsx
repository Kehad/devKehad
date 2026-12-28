import ModeTransition from "@/components/ModeTransition";
import "@/components/mode.css";
import "@/components/2d/scss/main.scss";

export const metadata = {
  title: "Kehinde Adigun (Kehad) — Full Stack Web Developer & Creative Technologist",
};

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="theme-2d">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Syne:wght@700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}<ModeTransition destination="/3d" /></body>
    </html>
  );
}
