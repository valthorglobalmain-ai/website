export function ProjectArt() {
  return (
    <svg
      className="project-art"
      viewBox="0 0 500 450"
      role="img"
      aria-label="Two complementary skills come together as one project"
    >
      <defs>
        <pattern
          id="pilotGrid"
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <circle r="1" cx="1" cy="1" fill="#434343" />
        </pattern>
        <linearGradient id="pRed" x2=".9" y2=".6">
          <stop stopColor="#ff6469" />
          <stop offset=".7" stopColor="#ff262e" />
          <stop offset="1" stopColor="#bd0815" />
        </linearGradient>
        <linearGradient id="pWhite" x2="1" y2=".8">
          <stop stopColor="white" />
          <stop offset=".65" stopColor="#f3f3f3" />
          <stop offset="1" stopColor="#a0a0a0" />
        </linearGradient>
        <path id="piece" d="M-186 0 0-108 0-34 52-4 0 26 0 108Z" />
        <path id="rightPiece" d="M186 0 0-108 0-34 52-4 0 26 0 108Z" />
      </defs>
      <rect x="16" y="34" width="468" height="378" fill="url(#pilotGrid)" />
      <path
        d="M16 53v-19h19m430 0h19v19M16 393v19h19m430 0h19v-19"
        stroke="#888"
        fill="none"
      />
      <g stroke="#484848" fill="none" strokeDasharray="4 5">
        <path d="M250 46v350M26 322l448-260M26 62l448 260" />
        <path d="M64 246 250 138 436 246 250 354Z" />
      </g>
      <g transform="translate(250 192)">
        {[0, 1].map((i) => (
          <g key={i} className={i ? "skill-b" : "skill-a"}>
            {Array.from({ length: 9 }, (_, j) => (
              <use
                key={j}
                href={i ? "#rightPiece" : "#piece"}
                transform={"translate(0 " + (42 - j * 5) + ")"}
                fill="#060606"
                stroke={i ? "#bbb" : "#ff262e"}
                strokeWidth="1.3"
              />
            ))}
          </g>
        ))}
        {[0, 1].map((i) => (
          <use
            key={i}
            className={i ? "skill-b" : "skill-a"}
            href={i ? "#rightPiece" : "#piece"}
            fill={i ? "url(#pWhite)" : "url(#pRed)"}
            stroke="#000"
            strokeWidth="3"
          />
        ))}
      </g>
      <g fill="#000" strokeWidth="2">
        <circle cx="250" cy="354" r="4" stroke="#ff262e" />
        <circle cx="64" cy="246" r="3" stroke="#fff" />
        <circle cx="436" cy="246" r="3" stroke="#fff" />
      </g>
      <text
        x="250"
        y="391"
        fill="white"
        textAnchor="middle"
        fontSize="12"
        letterSpacing="2"
      >
        TWO SKILLS · ONE PROJECT
      </text>
    </svg>
  );
}
export function PilotArt() {
  return (
    <svg
      viewBox="0 0 360 150"
      role="img"
      aria-label="Eight licensed photographs exchanged for one portfolio website"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <g
          key={i}
          transform={"translate(" + (4 + i * 5) + " " + (38 - i * 4) + ")"}
        >
          <rect
            width="96"
            height="81"
            rx="5"
            fill="black"
            stroke={i === 7 ? "white" : "#777"}
          />
          <path d="M6 72 36 40 53 56 66 44 90 72Z" fill="#ff262e" />
          <circle cx="65" cy="22" r="9" fill="white" />
        </g>
      ))}
      <path
        d="M156 54h46l-10-10m10 30h-46l10 10"
        stroke="white"
        strokeWidth="2"
        fill="none"
      />
      <g transform="translate(226 12)" fill="none">
        <rect width="130" height="105" rx="6" stroke="white" />
        <path d="M0 17h130M9 9h4m5 0h4m5 0h4" stroke="white" />
        <path d="M10 28h110v42H10z" fill="#ff262e" />
        <path d="M10 81h88M10 92h56" stroke="white" strokeWidth="3" />
      </g>
      <g fontSize="11" textAnchor="middle" fill="white" letterSpacing="1">
        <text x="68" y="143">
          08 IMAGES
        </text>
        <text x="291" y="143">
          01 WEBSITE
        </text>
      </g>
    </svg>
  );
}
