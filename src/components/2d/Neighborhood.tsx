// A lightweight map tile of the first stop. No scene code or WebGL on the link.
export default function Neighborhood() {
  return (
    <a href="/3d" className="neighborhood" aria-label="Visit the About building in the 3D portfolio">
      <svg viewBox="0 0 430 360" aria-hidden="true">
        <defs>
          <linearGradient id="board-edge" x2="0" y2="1">
            <stop stopColor="#ffa84f" /><stop offset="1" stopColor="#ce6139" />
          </linearGradient>
          <linearGradient id="shop-wall" x2="0" y2="1">
            <stop stopColor="#ff9356" /><stop offset="1" stopColor="#f35535" />
          </linearGradient>
          <g id="map-tree">
            <ellipse cy="1" rx="22" ry="9" fill="#193042" opacity=".23" />
            <path d="M-4 1v-49h8V1l-4 2Z" fill="#995036" />
            <path d="M0 3v-50h4V1Z" fill="#5f3740" />
            <path d="m-26-36 5-25 18-16 20 8 10 26-11 19-24 3Z" fill="#119672" />
            <path d="m-26-36 5-25 18-16 20 8-4 22-21 10Z" fill="#6fcd72" />
            <path d="m-21-61 18-16 20 8-14 12Z" fill="#c3e670" />
            <path d="m13-47 14 4-11 19-24 3 1-16Z" fill="#167968" />
          </g>
          <g id="map-window">
            <rect width="34" height="42" rx="2" fill="#ffefc9" />
            <path fill="#1b3656" d="M4 4h26v32H4z" />
            <path fill="#4a7b96" d="M4 4h26L4 30z" />
            <path stroke="#ffe7bd" strokeWidth="3" d="M17 3v34" />
            <rect x="-2" y="38" width="38" height="6" rx="1" fill="#fff4dd" />
            <path d="M-2 44h38v4H-2z" fill="#b64333" />
          </g>
        </defs>
        <path d="m17 221 210 91 184-92v22l-184 93L17 244Z" fill="url(#board-edge)" />
        <path d="m227 312 184-92v22l-184 93Z" fill="#ad493d" />
        <path d="m17 221 210 91 184-92v6l-184 92L17 227Z" fill="#ffde86" />
        <g transform="matrix(1 .435 -1 .5 201 129)">
          <path fill="#9bd763" d="M0 0h210v184H0z" />
          <path fill="#ffdd9d" d="M0 2h155v119H0z" />
          <path fill="#597082" d="M0 121h210v51H0z" />
          <path stroke="#ffefcc" strokeWidth="3" strokeDasharray="14 9" d="M0 146h210" />
          <path stroke="#fff4d9" strokeWidth="4" strokeDasharray="5 4" d="M78 123v48" />
          <path fill="#6a4343" opacity=".19" d="M14 98 145 12l29 13v86H43z" />
        </g>
        <g className="map-sapling"><use href="#map-tree" transform="translate(105 172) scale(.78)" /></g>
        <g className="map-shop">
        <g transform="matrix(1 .435 0 1 117 79)">
          <path fill="url(#shop-wall)" d="M0 0h131v105H0z" />
          <path fill="#b74434" d="M0 0h131v12H0z" />
          <use href="#map-window" x="9" y="48" />
          <use href="#map-window" x="88" y="48" />
          <path d="M49 105V45h33v60" fill="#ffe7b9" />
          <path d="M53 105V49h25v56" fill="#253650" />
          <path d="M56 53h19v26H56z" fill="#477597" />
          <circle cx="73" cy="86" r="2" fill="#ffca5c" />
          <rect x="24" y="13" width="83" height="28" rx="4" fill="#fff2cb" />
          <rect x="27" y="16" width="77" height="22" rx="2" fill="#27354d" />
          <text x="65" y="33" fontFamily="Arial,sans-serif" fontWeight="900" fontSize="17" textAnchor="middle" fill="#fff2cb">ABOUT</text>
        </g>
        <g transform="matrix(1 -.5 0 1 248 136)">
          <path fill="#c44332" d="M0 0h86v105H0z" />
          <path fill="#96373b" d="M0 0h86v12H0z" />
          <use href="#map-window" x="25" y="44" />
        </g>
        <path fill="#fff0c9" d="m110 72 92-46 139 60-93 47Z" />
        <path fill="#ffbb68" d="m110 72 138 61v11L110 83Z" />
        <path fill="#e88c55" d="m248 133 93-47v11l-93 47Z" />
        <path fill="#fa7143" d="m129 72 74-37 119 51-74 37Z" />
        <path fill="#cd4938" d="m129 72 74-37 119 51-9 4-110-47-65 33Z" />
        </g>
        <g className="map-sapling"><use href="#map-tree" transform="translate(374 219) scale(.72)" /></g>
        <g className="map-sapling"><use href="#map-tree" transform="translate(344 239)" /></g>
        <g className="map-sapling"><use href="#map-tree" transform="translate(79 222) scale(.92)" /></g>
        <g transform="translate(251 281)">
          <ellipse rx="14" ry="6" fill="#223246" opacity=".35" />
          <path d="M-6 0v-17M6 0v-17" stroke="#23324d" strokeWidth="7" />
          <path d="M-11 0h8M1 0h8" stroke="#fff1d8" strokeWidth="5" />
          <g transform="translate(8 -32)">
            <g className="map-wave" strokeLinecap="round">
              <path d="M0 0l8 4 4-10" stroke="#ac5a37" strokeWidth="5" fill="none" />
              <path d="M0 0l6 3" stroke="#ff663a" strokeWidth="7" />
            </g>
          </g>
          <rect x="-10" y="-37" width="20" height="23" rx="5" fill="#ff663a" />
          <rect x="-8" y="-51" width="16" height="16" rx="5" fill="#ac5a37" />
          <path d="M-9-44v-6q0-7 9-7t9 7v10H1v-6Z" fill="#38283a" />
        </g>
      </svg>
      <span>Explore in 3D <b aria-hidden="true">↗</b></span>
    </a>
  );
}
