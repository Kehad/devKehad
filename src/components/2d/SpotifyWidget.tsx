// function SpotifyMark() {
//   return (
//     <svg className="spotify-mark" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
//       <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.494 17.307c-.215.353-.675.466-1.028.25-2.817-1.722-6.363-2.112-10.539-1.158-.403.093-.807-.156-.899-.56-.093-.404.156-.808.56-.9 4.568-1.045 8.49-.607 11.656 1.33.353.216.466.676.25 1.038zm1.467-3.264c-.27.44-.849.578-1.288.307-3.226-1.982-8.143-2.556-11.958-1.398-.497.15-1.027-.132-1.178-.63-.15-.497.132-1.027.63-1.178 4.364-1.325 9.775-.688 13.487 1.592.44.27.578.848.307 1.288zm.126-3.41c-3.868-2.297-10.248-2.508-13.942-1.387-.593.18-1.221-.157-1.4-.75-.181-.594.156-1.222.75-1.402 4.246-1.289 11.287-1.042 15.748 1.605.534.317.708 1.011.391 1.545-.316.533-1.01.708-1.547.39z" />
//     </svg>
//   );
// }

// // A miniature sleeve inspired by the lighthouse and water in the 3D harbor.
// function HarborRecord() {
//   return (
//     <svg className="spotify-art" viewBox="0 0 340 148" fill="none" aria-hidden="true">
//       <ellipse cx="169" cy="133" rx="105" ry="7" fill="#168d97" opacity=".26" />
//       <g transform="translate(205 75)">
//         <g className="spotify-art__record">
//           <circle r="56" fill="#24354a" stroke="#142435" strokeWidth="3" />
//           <path d="M0 0 30-46A55 55 0 0 1 53-15ZM0 0-30 46A55 55 0 0 1-53 15Z" fill="#50637a" />
//           {[26, 31, 36, 41, 46, 51].map(r => <circle key={r} r={r} stroke="#101e32" opacity=".6" />)}
//           <circle r="21" fill="#ff683e" stroke="#fff0cc" strokeWidth="2" />
//           <circle r="7" fill="#ffce68" />
//           <circle r="3" fill="#24354a" />
//         </g>
//       </g>
//       <g transform="rotate(-8 128 73)">
//         <rect x="73" y="21" width="111" height="111" rx="6" fill="#d54e2b" stroke="#24354a" strokeWidth="3" />
//         <rect x="73" y="16" width="111" height="111" rx="6" fill="#fff6dc" stroke="#24354a" strokeWidth="3" />
//         <rect x="80" y="23" width="97" height="97" rx="2" fill="#ff9061" />
//         <circle cx="124" cy="65" r="29" fill="#ffe69a" />
//         <path d="M80 77q17-8 38 0t36-4l23 4v43H80Z" fill="#168d97" />
//         <path d="M80 88q20-12 43-1t54-3v36H80Z" fill="#24354a" />
//         <path d="M80 102q19-11 48-1t49-2v21H80Z" fill="#53c9c9" />
//         <path d="M80 111q20-9 50-1t47-2v12H80Z" fill="#14657d" />
//         <path d="M96 86h13m12 8h15m7 16h17m-23-30h11M94 49h17m42-14h11" stroke="#fff4d5" strokeWidth="3" strokeLinecap="round" />
//         <path d="M156 82h21v14l-15-5-21-1Z" fill="#24354a" />
//         <path d="m149 84 4-31h10l4 31Z" fill="#fff5d6" stroke="#24354a" strokeWidth="2" />
//         <path d="M153 57h10l1 7h-12Zm-2 15h14l1 7h-16Z" fill="#f55a39" />
//         <path d="M151 53h14V43h-14Z" fill="#ffd26c" stroke="#24354a" strokeWidth="2" />
//         <path d="M148 44l10-9 10 9Zm1 8h18v4h-18Z" fill="#24354a" />
//         <path d="M107 62q5-2 8 3 3-5 8-3m0-11q4-1 6 2 2-3 6-2" stroke="#24354a" strokeWidth="2" strokeLinecap="round" />
//       </g>
//       <path d="M41 52q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12Zm246 27q2 14 12 15-10 1-12 15-2-14-12-15 10-1 12-15Z" fill="#fff9e9" />
//       <path d="M265 27l9-10m-4 21 14-3M47 101l7 7" stroke="#ef5027" strokeWidth="4" strokeLinecap="round" />
//     </svg>
//   );
// }

// export default function SpotifyWidget() {
//   return (
//     <div className="spotify-widget-root" id="spotifyWidgetRoot">
//       <button type="button" className="spotify-pill" id="spotifyPill" aria-label="Open Spotify playlists"
//         aria-haspopup="dialog" aria-controls="spotifyDrawer" aria-expanded="false">
//         <SpotifyMark />
//         <span className="spotify-pill__label" id="spotifyPillLabel">Spotify Playlists</span>
//         <span className="spotify-pill__wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
//       </button>

//       <div className="spotify-drawer" id="spotifyDrawer" role="dialog" aria-label="Spotify playlists"
//         aria-hidden="true" inert data-lenis-prevent="">
//         <div className="spotify-drawer__header">
//           <span className="spotify-brand"><SpotifyMark />Spotify</span>
//           <button type="button" id="spotifyLogoutBtn" hidden>Disconnect</button>
//           <button type="button" id="spotifyCloseBtn" aria-label="Close Spotify player">
//             <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
//               stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
//               <path d="M6 6l12 12M6 18 18 6" />
//             </svg>
//           </button>
//         </div>
//         <div className="spotify-drawer__body">
//           <div className="spotify-prompt" id="spotifyPrompt">
//             <HarborRecord />
//             <div className="spotify-prompt__copy">
//               <h2>Your playlists</h2>
//               <p>Bring your favorite music along while you explore the portfolio.</p>
//               <button type="button" id="connectSpotifyBtn"><SpotifyMark />Connect with Spotify</button>
//             </div>
//           </div>
//           <div className="spotify-library" id="spotifyLibrary" hidden>
//             <div className="spotify-user">
//               <img id="spotifyUserAvatar" alt="" width="32" height="32" hidden />
//               <span id="spotifyUserName" />
//             </div>
//             <iframe id="spotifyPlayerIframe" width="100%" height="80" allowFullScreen hidden
//               allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
//               loading="lazy" title="Spotify playlist player" />
//             <div className="spotify-library__heading">
//               <h2>Your playlists</h2><span id="spotifyCount" />
//             </div>
//             <ul id="spotifyPlaylistsSection" aria-label="Your playlists" />
//           </div>
//           <p role="status" id="spotifyStatus" />
//           <button type="button" id="spotifyRetry" hidden>Try again</button>
//         </div>
//       </div>
//     </div>
//   );
// }


"use client";

import { useEffect } from "react";
import { initSpotifyWidget } from "../2d/scripts/spotifyWidget";

function SpotifyMark() {
  return (
    <svg
      className="spotify-mark"
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
    >
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.494 17.307c-.215.353-.675.466-1.028.25-2.817-1.722-6.363-2.112-10.539-1.158-.403.093-.807-.156-.899-.56-.093-.404.156-.808.56-.9 4.568-1.045 8.49-.607 11.656 1.33.353.216.466.676.25 1.038zm1.467-3.264c-.27.44-.849.578-1.288.307-3.226-1.982-8.143-2.556-11.958-1.398-.497.15-1.027-.132-1.178-.63-.15-.497.132-1.027.63-1.178 4.364-1.325 9.775-.688 13.487 1.592.44.27.578.848.307 1.288zm.126-3.41c-3.868-2.297-10.248-2.508-13.942-1.387-.593.18-1.221-.157-1.4-.75-.181-.594.156-1.222.75-1.402 4.246-1.289 11.287-1.042 15.748 1.605.534.317.708 1.011.391 1.545-.316.533-1.01.708-1.547.39z" />
    </svg>
  );
}

function HarborRecord() {
  return (
    <svg
      className="spotify-art"
      viewBox="0 0 340 148"
      fill="none"
      aria-hidden="true"
    >
      <ellipse
        cx="169"
        cy="133"
        rx="105"
        ry="7"
        fill="#168d97"
        opacity=".26"
      />

      <g transform="translate(205 75)">
        <g className="spotify-art__record">
          <circle
            r="56"
            fill="#24354a"
            stroke="#142435"
            strokeWidth="3"
          />

          <path
            d="M0 0 30-46A55 55 0 0 1 53-15ZM0 0-30 46A55 55 0 0 1-53 15Z"
            fill="#50637a"
          />

          {[26, 31, 36, 41, 46, 51].map((r) => (
            <circle
              key={r}
              r={r}
              stroke="#101e32"
              opacity=".6"
            />
          ))}

          <circle
            r="21"
            fill="#ff683e"
            stroke="#fff0cc"
            strokeWidth="2"
          />

          <circle r="7" fill="#ffce68" />
          <circle r="3" fill="#24354a" />
        </g>
      </g>

      <g transform="rotate(-8 128 73)">
        <rect
          x="73"
          y="21"
          width="111"
          height="111"
          rx="6"
          fill="#d54e2b"
          stroke="#24354a"
          strokeWidth="3"
        />

        <rect
          x="73"
          y="16"
          width="111"
          height="111"
          rx="6"
          fill="#fff6dc"
          stroke="#24354a"
          strokeWidth="3"
        />

        <rect
          x="80"
          y="23"
          width="97"
          height="97"
          rx="2"
          fill="#ff9061"
        />

        <circle cx="124" cy="65" r="29" fill="#ffe69a" />

        <path
          d="M80 77q17-8 38 0t36-4l23 4v43H80Z"
          fill="#168d97"
        />

        <path
          d="M80 88q20-12 43-1t54-3v36H80Z"
          fill="#24354a"
        />

        <path
          d="M80 102q19-11 48-1t49-2v21H80Z"
          fill="#53c9c9"
        />

        <path
          d="M80 111q20-9 50-1t47-2v12H80Z"
          fill="#14657d"
        />

        <path
          d="M96 86h13m12 8h15m7 16h17m-23-30h11M94 49h17m42-14h11"
          stroke="#fff4d5"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <path
          d="M156 82h21v14l-15-5-21-1Z"
          fill="#24354a"
        />

        <path
          d="m149 84 4-31h10l4 31Z"
          fill="#fff5d6"
          stroke="#24354a"
          strokeWidth="2"
        />

        <path
          d="M153 57h10l1 7h-12Zm-2 15h14l1 7h-16Z"
          fill="#f55a39"
        />

        <path
          d="M151 53h14V43h-14Z"
          fill="#ffd26c"
          stroke="#24354a"
          strokeWidth="2"
        />

        <path
          d="m148 44 10-9 10 9Zm1 8h18v4h-18Z"
          fill="#24354a"
        />

        <path
          d="M107 62q5-2 8 3 3-5 8-3m0-11q4-1 6 2 2-3 6-2"
          stroke="#24354a"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M41 52q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12Zm246 27q2 14 12 15-10 1-12 15-2-14-12-15 10-1 12-15Z"
        fill="#fff9e9"
      />

      <path
        d="m265 27 9-10m-4 21 14-3M47 101l7 7"
        stroke="#ef5027"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SpotifyWidget() {
  useEffect(() => {
    return initSpotifyWidget();
  }, []);

  return (
    <div
      className="spotify-widget-root"
      id="spotifyWidgetRoot"
    >
      <button
        type="button"
        className="spotify-pill"
        id="spotifyPill"
        aria-label="Open Spotify playlists"
        aria-haspopup="dialog"
        aria-controls="spotifyDrawer"
        aria-expanded="false"
      >
        <SpotifyMark />

        <span
          className="spotify-pill__label"
          id="spotifyPillLabel"
        >
          Spotify Playlists
        </span>

        <span
          className="spotify-pill__wave"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>

      <div
        className="spotify-drawer"
        id="spotifyDrawer"
        role="dialog"
        aria-label="Spotify playlists"
        aria-hidden="true"
        inert
        data-lenis-prevent=""
      >
        <div className="spotify-drawer__header">
          <span className="spotify-brand">
            <SpotifyMark />
            Spotify
          </span>

          <button
            type="button"
            id="spotifyLogoutBtn"
            hidden
          >
            Disconnect
          </button>

          <button
            type="button"
            id="spotifyCloseBtn"
            aria-label="Close Spotify player"
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M6 18 18 6" />
            </svg>
          </button>
        </div>

        <div className="spotify-drawer__body">
          <div
            className="spotify-prompt"
            id="spotifyPrompt"
          >
            <HarborRecord />

            <div className="spotify-prompt__copy">
              <h2>Your playlists</h2>

              <p>
                Bring your favorite music along while
                you explore the portfolio.
              </p>

              <button
                type="button"
                id="connectSpotifyBtn"
              >
                <SpotifyMark />
                Connect with Spotify
              </button>
            </div>
          </div>

          <div
            className="spotify-library"
            id="spotifyLibrary"
            hidden
          >
            <div className="spotify-user">
              <img
                id="spotifyUserAvatar"
                alt=""
                width="32"
                height="32"
                hidden
              />

              <span id="spotifyUserName" />
            </div>

            <iframe
              id="spotifyPlayerIframe"
              width="100%"
              height="80"
              allowFullScreen
              hidden
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              title="Spotify playlist player"
            />

            <div className="spotify-library__heading">
              <h2>Your playlists</h2>

              <span id="spotifyCount" />
            </div>

            <ul
              id="spotifyPlaylistsSection"
              aria-label="Your playlists"
            />
          </div>

          <p role="status" id="spotifyStatus" />

          <button
            type="button"
            id="spotifyRetry"
            hidden
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
