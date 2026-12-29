type Petal = {
  left: string;
  top: string;
  delay: string;
  size: number;
  flip?: boolean;
};

const PETALS: Petal[] = [
  { left: "12%", top: "28%", delay: "0s", size: 14 },
  { left: "26%", top: "18%", delay: "1.4s", size: 11, flip: true },
  { left: "38%", top: "34%", delay: "2.8s", size: 13 },
  { left: "60%", top: "22%", delay: "0.8s", size: 12, flip: true },
  { left: "74%", top: "30%", delay: "2.1s", size: 10 },
  { left: "86%", top: "20%", delay: "3.4s", size: 13, flip: true },
];

const BLOSSOMS = [
  { x: 58, y: 34, s: 1.15 },
  { x: 128, y: 52, s: 0.9 },
  { x: 204, y: 92, s: 1.05 },
  { x: 266, y: 128, s: 0.8 },
  { x: 238, y: 58, s: 0.75 },
  { x: 302, y: 76, s: 0.65 },
  { x: 92, y: 88, s: 0.7 },
  { x: 168, y: 30, s: 0.65 },
] as const;

const STARS = [
  [180, 70],
  [420, 48],
  [560, 96],
  [700, 42],
  [830, 82],
  [960, 52],
  [1080, 96],
  [1240, 44],
  [1360, 88],
  [640, 140],
  [900, 150],
  [340, 150],
] as const;

function Cloud({
  x,
  y,
  s,
  opacity = 1,
}: {
  x: number;
  y: number;
  s: number;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <ellipse cx="-58" cy="10" rx="56" ry="24" fill="var(--scene-cloud)" />
      <ellipse cx="0" cy="-8" rx="64" ry="33" fill="var(--scene-cloud)" />
      <ellipse cx="60" cy="10" rx="54" ry="23" fill="var(--scene-cloud)" />
      <rect
        x="-96"
        y="4"
        width="192"
        height="26"
        rx="13"
        fill="var(--scene-cloud)"
      />
      <path
        d="M-16 12 a17 17 0 1 1 17 17 a11 11 0 1 0 -11 -11"
        fill="none"
        stroke="var(--scene-cloud-shadow)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  );
}

function LanternDot({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <line
        x1={x}
        y1={y - 16}
        x2={x}
        y2={y - 7}
        stroke="var(--gold)"
        strokeWidth="2.5"
      />
      <ellipse
        cx={x}
        cy={y}
        rx="13"
        ry="11"
        fill="var(--gold)"
        className="glow-dark"
      />
      <ellipse cx={x} cy={y} rx="9" ry="8" fill="var(--red)" />
      <text
        x={x}
        y={y + 4}
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill="#FFE9A8"
        className="hanzi-display"
      >
        福
      </text>
    </g>
  );
}

/** Full decorative panorama (Ref motif). Token-driven; simplified on mobile. */
export function FooterScene({ background = false }: { background?: boolean }) {
  return (
    <div
      className={
        background
          ? "absolute inset-0 w-full overflow-hidden"
          : "relative w-full overflow-hidden border-t-2 border-[var(--line)]"
      }
      style={{
        background: background
          ? "linear-gradient(180deg, var(--scene-sky-1), var(--scene-sky-2) 55%, var(--scene-sky-3))"
          : "var(--scene-sky-1)",
      }}
      aria-hidden="true"
    >
      {/* Mobile: lightweight decorative band */}
      <div
        className={
          background
            ? "absolute inset-x-0 bottom-0 h-24 overflow-hidden md:hidden"
            : "relative h-20 overflow-hidden md:hidden"
        }
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, var(--scene-sky-1), var(--scene-sky-2) 60%, var(--scene-sky-3))",
          }}
        />
        {/* biome-ignore lint/a11y/noSvgWithoutTitle: decorative */}
        <svg
          viewBox="0 0 480 80"
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
        >
          <path
            d="M0 58 Q80 38 160 54 T320 48 T480 56 V80 H0 Z"
            fill="var(--scene-mtn-mid)"
            opacity="0.8"
          />
          <path
            d="M0 68 Q120 52 240 64 T480 62 V80 H0 Z"
            fill="var(--scene-mtn-near)"
          />
          <circle cx="360" cy="28" r="14" fill="var(--scene-orb)" />
          <circle
            cx="368"
            cy="22"
            r="12"
            fill="var(--scene-sky-1)"
            className="only-dark"
          />
        </svg>
      </div>

      {/* Desktop/tablet: full panorama */}
      <div
        className={
          background
            ? "relative hidden h-full md:block"
            : "relative hidden md:block"
        }
        style={
          background
            ? undefined
            : { height: "min(48vw, 560px)", minHeight: "360px" }
        }
      >
        {/* biome-ignore lint/a11y/noSvgWithoutTitle: decorative */}
        <svg
          viewBox="0 0 1440 540"
          preserveAspectRatio={background ? "xMidYMax slice" : "xMidYMax meet"}
          className={
            background
              ? "theme-scene absolute inset-0 h-full w-full"
              : "theme-scene absolute bottom-0 left-1/2 h-full w-auto max-w-none min-w-full -translate-x-[60%] sm:-translate-x-1/2"
          }
          style={{
            background:
              "linear-gradient(var(--scene-sky-1), var(--scene-sky-2) 55%, var(--scene-sky-3))",
          }}
        >
          <defs>
            <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: "var(--scene-sky-1)" }} />
              <stop offset="55%" style={{ stopColor: "var(--scene-sky-2)" }} />
              <stop offset="100%" style={{ stopColor: "var(--scene-sky-3)" }} />
            </linearGradient>
          </defs>
          <rect width="1440" height="540" fill="url(#scene-sky)" />

          {/* bintang: hanya malam */}
          <g className="only-dark" fill="#FFE9A8">
            {STARS.map(([x, y], i) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={i % 3 === 0 ? 3 : 2}
                opacity={0.55 + (i % 4) * 0.12}
              />
            ))}
          </g>
          {/* matahari (siang) / bulan sabit (malam) */}
          <circle
            cx="330"
            cy="96"
            r="64"
            fill="var(--scene-orb)"
            opacity="0.22"
          />
          <circle cx="330" cy="96" r="38" fill="var(--scene-orb)" />
          <circle
            cx="350"
            cy="84"
            r="33"
            fill="var(--scene-sky-1)"
            className="only-dark"
          />
          {/* burung: hanya siang */}
          <g
            className="only-light"
            fill="none"
            stroke="var(--muted)"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.55"
          >
            <path d="M512 92 q12 -11 24 0 q12 -11 24 0" />
            <path d="M586 122 q9 -8 18 0 q9 -8 18 0" />
            <path d="M452 130 q8 -7 16 0 q8 -7 16 0" />
          </g>
          <Cloud x={660} y={74} s={0.55} opacity={0.75} />
          <Cloud x={1010} y={88} s={0.45} opacity={0.65} />

          {/* pegunungan berlapis */}
          <path
            d="M0 340 L180 240 L340 320 L520 215 L700 325 L880 235 L1060 330 L1240 250 L1440 335 V540 H0 Z"
            fill="var(--scene-mtn-far)"
          />
          <path
            d="M0 402 Q200 315 420 386 T840 380 T1440 392 V540 H0 Z"
            fill="var(--scene-mtn-mid)"
          />

          {/* paviliun kecil di kiri */}
          <g opacity="0.9">
            <path
              d="M128 356 Q205 322 282 356 L264 362 L146 362 Z"
              fill="var(--scene-roof)"
            />
            <rect
              x="158"
              y="362"
              width="10"
              height="46"
              fill="var(--scene-building)"
            />
            <rect
              x="242"
              y="362"
              width="10"
              height="46"
              fill="var(--scene-building)"
            />
            <rect
              x="192"
              y="372"
              width="26"
              height="36"
              rx="12"
              fill="var(--scene-window)"
            />
            <rect
              x="140"
              y="406"
              width="130"
              height="9"
              rx="4"
              fill="var(--scene-building)"
            />
          </g>

          {/* bukit + pagoda di kanan */}
          <path
            d="M850 540 Q1000 362 1210 386 Q1370 404 1440 462 V540 Z"
            fill="var(--scene-mtn-near)"
          />
          <ellipse
            cx="1130"
            cy="300"
            rx="130"
            ry="150"
            fill="var(--gold)"
            className="glow-dark"
          />
          <g>
            <line
              x1="1130"
              y1="148"
              x2="1130"
              y2="186"
              stroke="var(--scene-roof)"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="1130" cy="144" r="8" fill="var(--gold)" />
            <path
              d="M1056 216 Q1130 178 1204 216 L1186 223 L1074 223 Z"
              fill="var(--scene-roof)"
            />
            <rect
              x="1092"
              y="223"
              width="76"
              height="40"
              fill="var(--scene-building)"
            />
            <rect
              x="1116"
              y="233"
              width="28"
              height="30"
              rx="13"
              fill="var(--scene-window)"
            />
            <path
              d="M1038 296 Q1130 254 1222 296 L1202 304 L1058 304 Z"
              fill="var(--scene-roof)"
            />
            <rect
              x="1082"
              y="304"
              width="96"
              height="44"
              fill="var(--scene-building)"
            />
            <rect
              x="1098"
              y="315"
              width="22"
              height="28"
              rx="10"
              fill="var(--scene-window)"
            />
            <rect
              x="1140"
              y="315"
              width="22"
              height="28"
              rx="10"
              fill="var(--scene-window)"
            />
            <path
              d="M1016 378 Q1130 330 1244 378 L1220 387 L1040 387 Z"
              fill="var(--scene-roof)"
            />
            <rect
              x="1070"
              y="387"
              width="120"
              height="52"
              fill="var(--scene-building)"
            />
            <rect
              x="1112"
              y="398"
              width="36"
              height="41"
              rx="17"
              fill="var(--scene-window)"
            />
            <rect
              x="1058"
              y="437"
              width="144"
              height="10"
              rx="5"
              fill="var(--scene-roof)"
            />
            <LanternDot x={1046} y={398} />
            <LanternDot x={1214} y={398} />
          </g>

          {/* gerbang paifang di tepi kanan */}
          <g>
            <rect
              x="1306"
              y="306"
              width="15"
              height="142"
              fill="var(--scene-building)"
            />
            <rect
              x="1392"
              y="306"
              width="15"
              height="142"
              fill="var(--scene-building)"
            />
            <path
              d="M1264 300 Q1356 272 1448 300 L1448 316 Q1356 292 1264 316 Z"
              fill="var(--scene-roof)"
            />
            <rect
              x="1284"
              y="336"
              width="144"
              height="13"
              rx="5"
              fill="var(--scene-roof)"
            />
            <LanternDot x={1356} y={372} />
          </g>

          {/* ranting bunga mei kiri atas */}
          <g fill="none" stroke="var(--scene-branch)" strokeLinecap="round">
            <path d="M-12 26 Q140 52 262 132" strokeWidth="11" />
            <path d="M108 46 Q192 36 272 68" strokeWidth="7" />
            <path d="M168 80 Q232 104 288 102" strokeWidth="6" />
          </g>
          {BLOSSOMS.map((b, i) => (
            <g
              key={`${b.x}-${b.y}`}
              transform={`translate(${b.x} ${b.y}) scale(${b.s})`}
            >
              {[0, 72, 144, 216, 288].map((a) => (
                <circle
                  key={a}
                  cx="0"
                  cy="-10"
                  r="9"
                  transform={`rotate(${a})`}
                  fill={
                    i % 2 ? "var(--scene-blossom-deep)" : "var(--scene-blossom)"
                  }
                />
              ))}
              <circle r="4" fill="var(--gold)" />
            </g>
          ))}

          {/* bukit depan + awan xiangyun */}
          <path
            d="M0 488 Q240 432 520 480 T1040 474 T1440 490 V540 H0 Z"
            fill="var(--scene-mtn-front)"
          />
          <Cloud x={128} y={492} s={1.15} />
          <Cloud x={452} y={516} s={0.85} opacity={0.92} />
          <Cloud x={790} y={506} s={0.7} opacity={0.85} />
          <Cloud x={1330} y={500} s={1.0} />
        </svg>

        {!background && (
          <div className="pointer-events-none absolute inset-0 hidden lg:block">
            {PETALS.map((p) => (
              <span
                key={`${p.left}-${p.top}`}
                className="animate-ref-petal absolute"
                style={{ left: p.left, top: p.top, animationDelay: p.delay }}
              >
                {/* biome-ignore lint/a11y/noSvgWithoutTitle: decorative */}
                <svg
                  width={p.size}
                  height={p.size}
                  viewBox="0 0 16 16"
                  style={{ transform: p.flip ? "scaleX(-1)" : undefined }}
                >
                  <path
                    d="M8 1 C10 3 14 5 14 9 C14 12.5 11 15 8 15 C5 15 2 12.5 2 9 C2 5 6 3 8 1 Z"
                    fill="var(--scene-blossom)"
                  />
                </svg>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
