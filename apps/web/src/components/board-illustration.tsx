const tiles = Array.from({ length: 25 }, (_, i) => {
  const row = Math.floor(i / 5);
  const col = i % 5;
  return {
    x: (col - row) * 34,
    y: (col + row) * 17,
    rank: row + col,
    center: row === 2 && col === 2,
  };
}).sort((a, b) => a.rank - b.rank);

export function BoardIllustration() {
  return (
    <svg className="board-art" viewBox="0 0 456 280" fill="none" aria-hidden="true">
      <defs>
        <path
          id="tile"
          d="M-31 -1.6 -3 -15.6Q0 -17 3 -15.6L31 -1.6Q34 0 31 1.6L3 15.6Q0 17 -3 15.6L-31 1.6Q-34 0 -31 -1.6Z"
        />
        <path id="edge" d="M-32.5 0v7q0 1 1.5 1.6l28 14q3 1.4 6 0l28-14q1.5-.6 1.5-1.6V0Z" />
        <radialGradient id="grid-fade">
          <stop offset=".54" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="fading">
          <rect width="456" height="280" fill="url(#grid-fade)" />
        </mask>
        <pattern id="grid" width="68" height="34" y="20" patternUnits="userSpaceOnUse" x="24">
          <path d="M0 17 34 0 68 17 34 34Z" stroke="var(--line)" strokeWidth="1.2" />
        </pattern>
      </defs>
      <rect width="456" height="280" fill="url(#grid)" mask="url(#fading)" />
      <g transform="translate(228 88)" className="tiles">
        {tiles.map(({ x, y, rank, center }) => (
          <g key={`${x}:${y}`} transform={`translate(${x} ${y - (center ? 9 : 0)})`}>
            <use href="#edge" fill={center ? '#dc411c' : 'var(--edge)'} />
            <use
              href="#tile"
              stroke={center ? '#fc5a30' : 'var(--seam)'}
              fill={center ? '#ff8b60' : rank % 2 ? 'var(--tile-b)' : 'var(--tile-a)'}
            />
          </g>
        ))}
      </g>
      <ellipse cx="228" cy="148" rx="31" ry="6" fill="#6a220a" opacity=".22" />
      <g className="hero-knight">
        <image href="/bw-knight.svg" x="183" y="56" width="90" height="94" />
      </g>
    </svg>
  );
}
