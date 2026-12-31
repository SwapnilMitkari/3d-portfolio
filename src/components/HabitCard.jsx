import "./HabitCard.css";

const pad = (n) => String(n).padStart(2, "0");

const Chip = () => (
  <svg viewBox="0 0 46 34" className="hc-chip" aria-hidden="true">
    <path d="M0 11.5h15v11H0M46 11.5H31v11h15M15 0v34M31 0v34M15 17h16" fill="none" stroke="#7a5a1c" strokeOpacity="0.65" strokeWidth="1.2" />
  </svg>
);

const Waves = () => (
  <svg viewBox="0 0 24 24" className="hc-waves" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 9.5a6 6 0 0 1 0 5M10 7a10.500 10.500 0 0 1 0 10M14 4.500a15 15 0 0 1 0 15" />
  </svg>
);

// One habit as a credit card. Front: its name, with the number it moved embossed like a card number.
// Back: the explanation. Everything is sized in em, and 35em is the card's width, so it scales cleanly.
const HabitCard = ({ habit, index, total = 6, className = "", children }) => (
  <span className={`hc hc-${index} ${className}`}>
    <span className="hc-face hc-front">
      <span className="hc-name">{habit.title}</span>
      <span className="hc-row">
        <Chip />
        <Waves />
      </span>
      <span className="hc-number">{habit.metric}</span>
      <span className="hc-foot">
        <span>
          <small>Card holder</small>
          Swapnil Mitkari
        </span>
        <span>
          <small>Habit</small>
          {pad(index + 1)} / {pad(total)}
        </span>
        <span className="hc-mark">
          S<i>.</i>
        </span>
      </span>
    </span>
    <span className="hc-face hc-back">
      <span className="hc-stripe" />
      <span className="hc-body">
        {habit.tag && <span className="hc-tag">{habit.tag} · QuickFarm</span>}
        {habit.body}
      </span>
      <span className="hc-sign">
        <b>{habit.metric}</b>
        <span>{habit.metricLabel}</span>
      </span>
    </span>
    {children}
  </span>
);

export default HabitCard;
