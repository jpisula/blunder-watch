const squares = Array.from({ length: 49 }, (_, index) => {
  const row = Math.floor(index / 7);
  const column = index % 7;
  return { x: (column - row) * 38, y: (row + column) * 16, light: (row + column) % 2 === 0 };
}).sort((a, b) => a.y - b.y);

export function MissingBoard() {
  return (
    <svg viewBox="0 0 640 330" fill="none" aria-hidden="true">
      <defs>
        <path
          id="square"
          d="M-34-1.6-4-14.2Q0-16 4-14.2L34-1.6Q38 0 34 1.6L4 14.2Q0 16-4 14.2L-34 1.6Q-38 0-34-1.6Z"
        />
        <path id="ridge" d="M-36 0v7q0 1 2 2L-4 21.6Q0 23.4 4 21.6L34 9q2-1 2-2V0Z" />
        <path
          id="four"
          fillRule="evenodd"
          d="M68 0H107V85H124V113H107V140H74V113H0V84ZM74 37L35 85H74Z"
        />
        <path
          id="zero"
          fillRule="evenodd"
          d="M0-73C41-73 65-45 65 0S41 73 0 73-65 45-65 0-41-73 0-73ZM0-45C-22-45-34-28-34 0S-22 45 0 45 34 28 34 0 22-45 0-45Z"
        />
        <linearGradient id="orange" x2="0" y2="1">
          <stop stopColor="#ff7746" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
        <radialGradient id="falloff">
          <stop offset=".46" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="vignette">
          <rect width="640" height="330" fill="url(#falloff)" />
        </mask>
        <pattern id="grid404" width="76" height="32" patternUnits="userSpaceOnUse" x="16" y="78">
          <path d="M0 16 38 0 76 16 38 32Z" stroke="var(--line)" strokeWidth="1.5" />
        </pattern>
        <filter id="soft-shadow" x="-25%" y="-150%" width="150%" height="400%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect width="640" height="330" fill="url(#grid404)" mask="url(#vignette)" />
      <g transform="translate(320 94)" className="tiles">
        {squares.map(({ x, y, light }) => {
          const accent = x === 76 && y === 160;
          const marked = x === -152 && y === 128;
          return (
            <g key={`${x}:${y}`} transform={`translate(${x} ${y})`}>
              <use href="#ridge" fill={accent ? '#de421e' : 'var(--edge)'} />
              <use
                href="#square"
                fill={accent ? 'url(#orange)' : light ? 'var(--tile-a)' : 'var(--tile-b)'}
                stroke={accent ? '#fa5b2a' : 'var(--seam)'}
              />
              {marked && (
                <path
                  d="m-7-3 14 6m-14 0 14-6"
                  stroke="var(--accent)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}
      </g>
      <g fill="#071325" opacity=".27" filter="url(#soft-shadow)">
        <ellipse cx="187" cy="199" rx="49" ry="8" />
        <ellipse cx="320" cy="201" rx="57" ry="11" />
        <ellipse cx="469" cy="199" rx="44" ry="8" />
      </g>
      <g transform="translate(320 118)">
        <g fill="var(--number-base)">
          <use href="#four" x="-213" y="-62" />
          <use href="#four" x="85" y="-62" />
        </g>
        <g fill="var(--number-face)">
          <use href="#four" x="-213" y="-70" />
          <use href="#four" x="85" y="-70" />
        </g>
        <ellipse rx="39" ry="50" fill="var(--paper)" />
        <use href="#zero" y="8" fill="#ca3918" />
        <use href="#zero" fill="url(#orange)" />
        <image href="/bw-knight.svg" x="-24" y="-26" width="48" height="50" />
      </g>
      <g stroke="var(--accent)" strokeWidth="4" strokeLinecap="round">
        <path d="M93 60 81 53m27-10-6-14m430 55 15-10" />
        <path d="M418 14v16m-8-8h16" strokeWidth="3" />
      </g>
    </svg>
  );
}
