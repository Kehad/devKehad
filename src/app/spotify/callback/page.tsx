"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { handleSpotifyCallback } from "../../../components/2d/services/spotify";

export default function SpotifyCallbackPage() {
  const hasStarted = useRef(false);

  const [status, setStatus] = useState("Connecting to Spotify...");
  const [error, setError] = useState("");

  useEffect(() => {
    // Prevent duplicate processing during React Strict Mode.
    if (hasStarted.current) return;
    hasStarted.current = true;

    const completeLogin = async () => {
      try {
        const result = await handleSpotifyCallback();

        if (result.success) {
          setStatus("Spotify connected successfully!");

          // Return to the portfolio. The widget can now load the session.
          window.location.replace("/#spotify");
          return;
        }

        if (result.noCode) {
          setError("No Spotify authorization code was received.");
          return;
        }

        setError(result.error || "Unable to connect to Spotify.");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    };

    completeLogin();
  }, []);

  return (
    <main style={{ display: "grid", placeItems: "center", minHeight: "100dvh", paddingInline: 24, textAlign: "center" }}>
      <div style={{ maxWidth: 440 }}>
        <div>♫</div>

        <h1>
          {error ? "Spotify connection failed" : "Connecting Spotify"}
        </h1>

        <p>
          {error || status}
        </p>

        {error && (
          <div>
            <Link
              href="/#spotify"
              style={{ color: "#65ee98" }}
            >
              Return to Kehad
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
