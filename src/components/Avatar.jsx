// "Mini Swapnil": Swapnil's own pixel-art mascot, redrawn as SVG pixels.
// Big hair, square glasses, a full beard, a green tee and an "idea" spark.
// `face` crops to the head, for small spots like the nav guide.

const COLORS = {
  K: "#151515", // hair, beard, frames
  S: "#E8A07E", // skin
  M: "#F6C9AE", // mouth
  G: "#2E9E54", // tee
  g: "#1E7A3D", // tee shadow
};

// 22 × 26 grid. "." is empty. Lens interiors and pupils are drawn separately so they can animate.
const PIXELS = [
  ".....KKKKKKK..........",
  "...KKKKKKKKKKK........",
  ".KKKKKKKKKKKKKKKK.....",
  ".KKKKKKKKKKKKKKKK.....",
  "KKKKKKKKKKKKKKKKKK....",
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
  ".GGgGGGGGGGGGGgGG.....",
];

const LENSES = [3, 11].flatMap((x) => [10, 11, 12].flatMap((y) => [0, 1, 2, 3].map((dx) => [x + dx, y])));
const SPARKS = [
  [19, 4], [20, 3], [21, 2],
  [19, 6], [20, 6], [21, 6],
  [19, 8], [20, 9], [21, 10],
];

const Px = ({ x, y, fill }) => <rect x={x} y={y} width="1.02" height="1.02" fill={fill} />;

const Avatar = ({ face = false, className = "" }) => {
  return (
    <svg
      viewBox={face ? "0 0 18 21" : "0 0 22 26"}
      className={className}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Mini Swapnil, a pixel-art version of Swapnil"
    >
      {PIXELS.flatMap((row, y) =>
        [...row].map((code, x) => (code === "." ? null : <Px key={`${x}-${y}`} x={x} y={y} fill={COLORS[code]} />))
      )}

      {LENSES.map(([x, y]) => (
        <Px key={`lens-${x}-${y}`} x={x} y={y} fill="#ffffff" />
      ))}

      {/* Pupils glance from side to side */}
      <g className="pixel-look">
        {[[4, 11], [12, 11]].map(([x, y]) => (
          <Px key={`pupil-${x}-${y}`} x={x} y={y} fill={COLORS.K} />
        ))}
      </g>

      {/* Blink: lids close over the lenses for a moment */}
      <g className="pixel-blink">
        {LENSES.map(([x, y]) => (
          <Px key={`lid-${x}-${y}`} x={x} y={y} fill={y === 11 ? COLORS.K : COLORS.S} />
        ))}
      </g>

      {!face && (
        <g className="pixel-spark">
          {SPARKS.map(([x, y]) => (
            <Px key={`spark-${x}-${y}`} x={x} y={y} fill="#F2C230" />
          ))}
        </g>
      )}
    </svg>
  );
};

export default Avatar;
