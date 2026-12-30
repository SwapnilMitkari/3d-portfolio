// How the money moves in each system, as a small loop: five hops, held in the middle, one hub,
// shop to phone to shop, yes now and money later, and a clock that never stops.
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Dot = ({ path, dur, points, times, r = 4, begin = "0s", white }) => (
  <circle r={r} className={white ? "fill-white" : "fill-accent"}>
    {!still() && <animateMotion path={path} dur={dur} begin={begin} repeatCount="indefinite" calcMode="linear" {...(points && { keyPoints: points, keyTimes: times })} />}
  </circle>
);
const line = { fill: "none", stroke: "rgba(255,255,255,.28)", strokeWidth: 1.5 };
const stop = { fill: "#111", stroke: "rgba(255,255,255,.7)", strokeWidth: 1.5 };

const routes = {
  upi: () => (
    <>
      <path d="M8 24H152" {...line} />
      {[8, 44, 80, 116, 152].map((x) => <circle key={x} cx={x} cy="24" r="5.5" {...stop} />)}
      <Dot path="M8 24H152" dur="3.6s" points="0;.25;.25;.5;.5;.75;.75;1;1" times="0;.14;.2;.34;.4;.54;.6;.74;1" />
    </>
  ),
  alipay: () => (
    <>
      <path d="M8 24H152" {...line} />
      <circle cx="8" cy="24" r="5.5" {...stop} />
      <rect x="65" y="9" width="30" height="30" rx="7" {...stop} />
      <circle cx="152" cy="24" r="5.5" {...stop} />
      <Dot path="M8 24H152" dur="4.4s" points="0;.5;.5;1;1" times="0;.2;.7;.9;1" />
    </>
  ),
  pix: () => (
    <>
      {[[30, 8], [130, 8], [14, 24], [146, 24], [30, 40], [130, 40]].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <path d={`M80 24L${x} ${y}`} {...line} />
          <circle cx={x} cy={y} r="4.5" {...stop} />
        </g>
      ))}
      <rect x="69" y="13" width="22" height="22" rx="4" transform="rotate(45 80 24)" {...stop} />
      <Dot path="M30 8L80 24L146 24L80 24L130 40L80 24L14 24L80 24Z" dur="5.6s" />
    </>
  ),
  mpesa: () => (
    <>
      <path d="M16 30Q48 -4 80 24Q112 -4 144 30" {...line} />
      <rect x="6" y="24" width="20" height="16" rx="3" {...stop} />
      <rect x="71" y="12" width="18" height="30" rx="4" {...stop} />
      <rect x="134" y="24" width="20" height="16" rx="3" {...stop} />
      <Dot path="M16 30Q48 -4 80 24Q112 -4 144 30" dur="3.8s" points="0;.5;.5;1;1" times="0;.32;.5;.82;1" />
    </>
  ),
  cards: () => (
    <>
      <path d="M8 14H152M8 34H152" {...line} />
      <circle cx="8" cy="14" r="5" {...stop} />
      <circle cx="152" cy="14" r="5" {...stop} />
      <circle cx="8" cy="34" r="5" {...stop} />
      <circle cx="152" cy="34" r="5" {...stop} />
      <Dot white path="M8 14H152" dur="6s" points="0;1;1" times="0;.14;1" />
      <Dot path="M8 34H152" dur="6s" points="0;0;1;1" times="0;.18;.9;1" />
    </>
  ),
  fednow: () => (
    <>
      <path d="M8 24H58M102 24H152" {...line} />
      <circle cx="8" cy="24" r="5.5" {...stop} />
      <circle cx="152" cy="24" r="5.5" {...stop} />
      <circle cx="80" cy="24" r="20" {...line} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => <path key={n} d="M80 7V10" transform={`rotate(${n * 30} 80 24)`} {...line} />)}
      <Dot path="M80 4A20 20 0 1 1 79.9 4Z" dur="3s" />
      <Dot white r="3" path="M8 24H152" dur="1.5s" />
    </>
  ),
};
const alias = { visa: "cards", mastercard: "cards", card: "cards" };

const PayRoute = ({ id }) => {
  const Route = routes[id] || routes[alias[id]] || routes.upi;
  return (
    <svg viewBox="0 0 160 48" className="mt-4 h-12 w-full max-w-[10rem]" aria-hidden="true">
      <Route />
    </svg>
  );
};

export default PayRoute;
