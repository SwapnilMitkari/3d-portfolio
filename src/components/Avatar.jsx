// "Mini Swapnil": a chibi version of Swapnil's avatar, with round glasses and a green tee.
// `face` shows only the head, for small spots like the nav guide.

const Avatar = ({ face = false, className = "" }) => {
  return (
    <svg
      viewBox={face ? "18 14 84 84" : "0 0 130 150"}
      className={className}
      role="img"
      aria-label={face ? "Mini Swapnil" : "Mini Swapnil waving"}
    >
      {!face && (
        <>
          <ellipse cx="60" cy="146" rx="34" ry="4" fill="#111" opacity="0.12" />
          <path d="M28 146 C28 116 42 104 60 104 C78 104 92 116 92 146 Z" fill="#22c55e" stroke="#111" strokeWidth="3" />
          <path d="M51 104 L60 116 L69 104" fill="#16a34a" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M34 120 Q24 132 30 142" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" />
          <g className="avatar-wave">
            <path d="M88 116 Q104 104 104 84" fill="none" stroke="#111" strokeWidth="11" strokeLinecap="round" />
            <path d="M88 116 Q104 104 104 84" fill="none" stroke="#22c55e" strokeWidth="6" strokeLinecap="round" />
            <circle cx="104" cy="80" r="7" fill="#f1c6a0" stroke="#111" strokeWidth="3" />
          </g>
          <rect x="52" y="92" width="16" height="14" rx="5" fill="#f1c6a0" stroke="#111" strokeWidth="3" />
        </>
      )}

      <circle cx="24" cy="62" r="7" fill="#f1c6a0" stroke="#111" strokeWidth="3" />
      <circle cx="96" cy="62" r="7" fill="#f1c6a0" stroke="#111" strokeWidth="3" />
      <circle cx="60" cy="58" r="36" fill="#f1c6a0" stroke="#111" strokeWidth="3" />
      <path
        d="M24 54 C20 24 46 14 62 16 C84 17 100 30 96 54 C90 42 78 36 68 38 C62 30 48 30 42 38 C34 40 28 46 24 54 Z"
        fill="#1b1b1b"
        stroke="#111"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M58 17 C60 8 70 6 72 12" fill="none" stroke="#1b1b1b" strokeWidth="5" strokeLinecap="round" />

      <circle cx="46" cy="62" r="11" fill="#fff" fillOpacity="0.55" stroke="#111" strokeWidth="3" />
      <circle cx="74" cy="62" r="11" fill="#fff" fillOpacity="0.55" stroke="#111" strokeWidth="3" />
      <path d="M57 61 Q60 58 63 61" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" />

      <g className="avatar-eyes">
        <ellipse cx="46" cy="63" rx="3.4" ry="4" fill="#111" />
        <ellipse cx="74" cy="63" rx="3.4" ry="4" fill="#111" />
        <circle cx="47.4" cy="61.4" r="1.2" fill="#fff" />
        <circle cx="75.4" cy="61.4" r="1.2" fill="#fff" />
      </g>

      <ellipse cx="37" cy="77" rx="5" ry="3" fill="#e1262d" opacity="0.35" />
      <ellipse cx="83" cy="77" rx="5" ry="3" fill="#e1262d" opacity="0.35" />
      <path d="M51 78 Q60 87 69 78" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

export default Avatar;
