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

/** Full decorative panorama (Ref motif). Token-driven; simplified on mobile. */
export function FooterScene() {
  return (
    <div
      className="relative w-full overflow-hidden border-t-2 border-[var(--line)]"
      style={{ background: "var(--scene-sky-1)" }}
      aria-hidden="true"
    >
      {/* Mobile: lightweight decorative band */}
      <div className="relative h-20 overflow-hidden md:hidden">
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
        className="relative hidden md:block"
        style={{ height: "min(48vw, 560px)", minHeight: "360px" }}
      >
        {/* biome-ignore lint/a11y/noSvgWithoutTitle: decorative */}
        <svg
          viewBox="0 0 1440 540"
          preserveAspectRatio="xMidYMax slice"
          className="theme-scene absolute bottom-0 left-1/2 h-full w-auto min-w-full max-w-none -translate-x-1/2"
          style={{
            background:
              "linear-gradient(var(--scene-sky-1), var(--scene-sky-2) 55%, var(--scene-sky-3))",
          }}
        >
          <defs>
            <linearGradient
              id="vermilion-scene-sky"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" style={{ stopColor: "var(--scene-sky-1)" }} />
              <stop offset="55%" style={{ stopColor: "var(--scene-sky-2)" }} />
              <stop offset="100%" style={{ stopColor: "var(--scene-sky-3)" }} />
            </linearGradient>
          </defs>
          <rect width="1440" height="540" fill="url(#vermilion-scene-sky)" />

          <g className="only-dark" fill="var(--scene-window)">
            {[
              [70, 60],
              [160, 120],
              [260, 52],
              [470, 95],
              [610, 46],
              [760, 110],
              [960, 58],
              [1070, 130],
              [1250, 70],
              [1360, 120],
              [540, 155],
              [840, 70],
            ].map(([x, y], i) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={i % 3 === 0 ? 2.4 : 1.6}
              />
            ))}
          </g>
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

          <g
            className="only-light"
            fill="none"
            stroke="var(--muted)"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.55"
          >
            <path d="M690 134 Q700 126 710 134 Q720 126 730 134" />
            <path d="M860 96 Q870 88 880 96 Q890 88 900 96" />
            <path d="M150 150 Q160 142 170 150 Q180 142 190 150" />
          </g>

          <g transform="translate(800,118) scale(0.9)">
            <ellipse
              cx="-58"
              cy="10"
              rx="56"
              ry="24"
              fill="var(--scene-cloud)"
            />
            <ellipse cx="0" cy="-8" rx="64" ry="33" fill="var(--scene-cloud)" />
            <ellipse
              cx="60"
              cy="10"
              rx="54"
              ry="23"
              fill="var(--scene-cloud)"
            />
            <rect
              x="-96"
              y="4"
              width="192"
              height="26"
              rx="13"
              fill="var(--scene-cloud)"
            />
            <path
              d="M-110 30 Q-56 42 0 30 Q56 42 110 30"
              fill="none"
              stroke="var(--scene-cloud-shadow)"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <g transform="translate(1360,154) scale(0.7)">
            <ellipse
              cx="-58"
              cy="10"
              rx="56"
              ry="24"
              fill="var(--scene-cloud)"
            />
            <ellipse cx="0" cy="-8" rx="64" ry="33" fill="var(--scene-cloud)" />
            <ellipse
              cx="60"
              cy="10"
              rx="54"
              ry="23"
              fill="var(--scene-cloud)"
            />
            <rect
              x="-96"
              y="4"
              width="192"
              height="26"
              rx="13"
              fill="var(--scene-cloud)"
            />
          </g>

          <path
            d="M0 340 L180 240 L340 320 L520 215 L700 325 L880 235 L1060 330 L1240 250 L1440 335 V540 H0 Z"
            fill="var(--scene-mtn-far)"
          />
          <path
            d="M0 402 Q200 315 420 386 T840 380 T1440 392 V540 H0 Z"
            fill="var(--scene-mtn-mid)"
          />

          <g opacity="0.92">
            <path
              d="M90 412 L90 352 L152 352 L152 314 L258 314 L258 352 L320 352 L320 412 Z"
              fill="var(--scene-mtn-near)"
            />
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
            <circle cx="1130" cy="144" r="7" fill="var(--scene-roof)" />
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
            <rect
              x="1102"
              y="447"
              width="56"
              height="93"
              fill="var(--scene-mtn-near)"
            />
          </g>

          <g opacity="0.95">
            <rect
              x="1254"
              y="348"
              width="204"
              height="12"
              rx="5"
              fill="var(--scene-roof)"
            />
            <rect
              x="1272"
              y="318"
              width="168"
              height="10"
              rx="4"
              fill="var(--scene-roof)"
            />
            <rect
              x="1296"
              y="294"
              width="120"
              height="10"
              rx="4"
              fill="var(--scene-roof)"
            />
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
          </g>

          <g fill="none" stroke="var(--scene-branch)" strokeLinecap="round">
            <path d="M1440 112 Q1260 185 1060 232" strokeWidth="14" />
            <path d="M1255 176 Q1190 158 1140 188" strokeWidth="7" />
            <path d="M1170 206 Q1105 244 1060 296" strokeWidth="6" />
            <path d="M1315 150 Q1365 196 1390 256" strokeWidth="6" />
            <g fill="var(--scene-blossom)" stroke="none">
              {[
                [1062, 232, 13],
                [1118, 252, 11],
                [1178, 194, 13],
                [1238, 176, 11],
                [1218, 256, 10],
                [1298, 206, 12],
                [1362, 236, 13],
                [1335, 150, 10],
                [1262, 228, 9],
                [1398, 184, 12],
                [1095, 286, 9],
                [1150, 164, 10],
                [1418, 256, 10],
              ].map(([cx, cy, r], i) => (
                <g key={`${cx}-${cy}`} transform={`translate(${cx} ${cy})`}>
                  <circle
                    r={r as number}
                    fill={
                      i % 2
                        ? "var(--scene-blossom-deep)"
                        : "var(--scene-blossom)"
                    }
                  />
                  <circle
                    r={(r as number) * 0.35}
                    fill="var(--scene-window)"
                    opacity="0.9"
                  />
                </g>
              ))}
            </g>
          </g>

          <path
            d="M0 488 Q240 432 520 480 T1040 474 T1440 490 V540 H0 Z"
            fill="var(--scene-mtn-front)"
          />
        </svg>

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
      </div>
    </div>
  );
}
