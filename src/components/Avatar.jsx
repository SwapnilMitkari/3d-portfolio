// "Mini Swapnil": Swapnil's own pixel-art mascot, redrawn as SVG pixels, dressed as a builder.
// Hard hat, square glasses, a full beard, a green tee and a tool belt. In the full version
// he swings a hammer onto an "MVP" brick, and sparks fly on every hit.
// `face` crops to the head (with the hard hat), for small spots like the nav guide.

const COLORS = {
  K: "#151515", // hair, beard, frames
  S: "#E8A07E", // skin
  M: "#F6C9AE", // mouth
  G: "#2E9E54", // tee
  g: "#1E7A3D", // tee shadow
  Y: "#F5B800", // hard hat
  y: "#C98F00", // hard hat brim and ridge
  B: "#7A4A21", // tool belt
  b: "#F2C230", // belt buckle
};

// 22 × 27 grid. "." is empty. Lens interiors and pupils are drawn separately so they can animate.
const PIXELS = [
  "......YYYYYY..........",
  "....YYYYyYYYYY........",
  "...YYYYYyYYYYYY.......",
  "..YYYYYYyYYYYYYY......",
  "..YYYYYYyYYYYYYY......",
  "yyyyyyyyyyyyyyyyyyy...",
  "KKKKSSSSSSSSSSKKKK....",
  ".KKSSSSSSSSSSSSKK.....",
  ".KSKKKKSSSSKKKKSK.....",
  ".KSSSSSSSSSSSSSSK.....",
  ".SKKKKKKKKKKKKKKS.....",
  ".SK....KKKK....KS.....",
  ".SK....KSSK....KS.....",
  ".SK....KSSK....KS.....",
  "..KKKKKKSSKKKKKK......",
  "..KSSSSSSSSSSSSK......",
  "..KKSSSSSSSSSSKK......",
  "..KKKSKKKKKKSKKK......",
  "..KKKKKMMMMKKKKK......",
  "..KKKKKKKKKKKKKK......",
  "...KKKKKKKKKKKK.......",
  ".....KKKKKKKK.........",
  ".......SSSS...........",
  "...GGGGGGGGGGGG.......",
  "..GGGGGGGGGGGGGG......",
  ".GGgGGGGGGGGGGgGG.....",
  ".BBBBBBbbBBBBBBBB.....",
];

const LENSES = [3, 11].flatMap((x) => [11, 12, 13].flatMap((y) => [0, 1, 2, 3].map((dx) => [x + dx, y])));

// The right arm, from the shoulder up to the hand that holds the hammer.
const ARM = [[16, 23], [17, 23], [17, 22], [18, 22], [18, 21], [19, 21]];
const HAND = [[19, 20], [20, 20], [19, 19], [20, 19]];

// The brick being built, and the sparks that fly when the hammer lands.
const BRICK = { x: 24, y: 21, w: 9, h: 6 };
const SPARKS = [[25, 18], [26, 17], [28, 16], [30, 17], [31, 18]];

const Px = ({ x, y, fill }) => <rect x={x} y={y} width="1.02" height="1.02" fill={fill} />;

const Avatar = ({ face = false, className = "" }) => {
  return (
    <svg
      viewBox={face ? "0 0 19 22" : "0 0 34 27"}
      className={className}
      shapeRendering="crispEdges"
      role="img"
      aria-label={face ? "Mini Swapnil in a hard hat" : "Mini Swapnil in a hard hat, hammering an MVP brick into place"}
    >
      {PIXELS.flatMap((row, y) =>
        [...row].map((code, x) => (code === "." ? null : <Px key={`${x}-${y}`} x={x} y={y} fill={COLORS[code]} />))
      )}

      {LENSES.map(([x, y]) => (
        <Px key={`lens-${x}-${y}`} x={x} y={y} fill="#ffffff" />
      ))}

      {/* Pupils glance from side to side */}
      <g className="pixel-look">
        {[[4, 12], [12, 12]].map(([x, y]) => (
          <Px key={`pupil-${x}-${y}`} x={x} y={y} fill={COLORS.K} />
        ))}
      </g>

      {/* Blink: lids close over the lenses for a moment */}
      <g className="pixel-blink">
        {LENSES.map(([x, y]) => (
          <Px key={`lid-${x}-${y}`} x={x} y={y} fill={y === 12 ? COLORS.K : COLORS.S} />
        ))}
      </g>

      {!face && (
        <>
          {/* The brick: red, with mortar lines, squashing a little on each hit */}
          <g className="build-brick">
            <rect x={BRICK.x} y={BRICK.y} width={BRICK.w} height={BRICK.h} fill="#E1262D" />
            <rect x={BRICK.x} y={BRICK.y} width={BRICK.w} height="1" fill="#F05A5F" />
            <rect x={BRICK.x} y={BRICK.y + BRICK.h - 1} width={BRICK.w} height="1" fill="#A3161B" />
            <text
              x={BRICK.x + BRICK.w / 2}
              y={BRICK.y + 4.1}
              textAnchor="middle"
              fontFamily="'JetBrains Mono', monospace"
              fontWeight="700"
              fontSize="2.9"
              fill="#fff"
              shapeRendering="auto"
            >
              MVP
            </text>
          </g>

          <g className="build-sparks">
            {SPARKS.map(([x, y]) => (
              <Px key={`spark-${x}-${y}`} x={x} y={y} fill="#F2C230" />
            ))}
          </g>

          {ARM.map(([x, y]) => (
            <Px key={`arm-${x}-${y}`} x={x} y={y} fill={COLORS.G} />
          ))}

          {/* The hammer swings from the hand */}
          <g className="build-hammer">
            <rect x="20" y="19" width="8" height="1.2" fill="#8B5A2B" />
            <rect x="27" y="16.5" width="2.4" height="4.5" fill="#6B7280" />
            <rect x="27" y="16.5" width="2.4" height="1" fill="#9CA3AF" />
          </g>

          {HAND.map(([x, y]) => (
            <Px key={`hand-${x}-${y}`} x={x} y={y} fill={COLORS.S} />
          ))}
        </>
      )}
    </svg>
  );
};

export default Avatar;
