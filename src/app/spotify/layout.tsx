import type { ReactNode } from "react";

export const metadata = {
  title: "Connect Spotify | Kehad",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default function SpotifyLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#172738", color: "#fff9e9", fontFamily: "system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
