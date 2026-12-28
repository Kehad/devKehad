import ModeTransition from "@/components/ModeTransition";
import "@/components/mode.css";
import "@/components/3d/index.css";

export const metadata = {
  title: "Kehinde Adigun (Kehad) — Interactive 3D Portfolio",
};

export default function SceneLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="theme-3d">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-slate-100 antialiased selection:bg-sky-500 selection:text-slate-950">
        {children}<ModeTransition destination="/" />
      </body>
    </html>
  );
}
