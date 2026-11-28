// "Mini Swapnil": a chibi Swapnil with a side-swept quiff, rounded glasses and a green tee,
// waving with one hand and holding a red notebook of product notes in the other.
// `face` shows only the head, for small spots like the nav guide.

const SKIN = "#F3C9A5";
const INK = "#111111";
const HAIR = "#1d1d1f";

const Avatar = ({ face = false, className = "" }) => {
  return (
    <svg
      viewBox={face ? "22 14 96 96" : "0 0 140 166"}
      className={className}
      role="img"
      aria-label={face ? "Mini Swapnil" : "Mini Swapnil waving, holding a notebook"}
    >
      {!face && (
        <>
          <ellipse cx="70" cy="162" rx="38" ry="4" fill={INK} opacity="0.12" />

          {/* Tee */}
          <path d="M34 162 C33 132 48 116 70 116 C92 116 107 132 106 162 Z" fill="#22c55e" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M58 117 Q70 128 82 117" fill={SKIN} stroke={INK} strokeWidth="2.5" />
          <path d="M46 132 L46 150 M94 132 L94 150" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />

          {/* Notebook in the left hand */}
          <g transform="rotate(-10 40 140)">
            <rect x="22" y="124" width="30" height="36" rx="3" fill="#e1262d" stroke={INK} strokeWidth="3" />
            <path d="M28 124 L28 160" stroke={INK} strokeWidth="2" />
            <path d="M33 134 H46 M33 141 H46 M33 148 H42" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          </g>
          <circle cx="50" cy="146" r="6.5" fill={SKIN} stroke={INK} strokeWidth="3" />

          {/* Waving right arm */}
          <g className="avatar-wave">
            <path d="M96 128 Q114 118 116 96" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" />
            <path d="M96 128 Q114 118 116 96" fill="none" stroke="#22c55e" strokeWidth="7" strokeLinecap="round" />
            <circle cx="116" cy="90" r="8" fill={SKIN} stroke={INK} strokeWidth="3" />
            <path d="M111 84 L110 79 M116 82 L116 77 M121 84 L122 79" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* Neck */}
          <rect x="62" y="100" width="16" height="16" rx="6" fill={SKIN} stroke={INK} strokeWidth="3" />
        </>
      )}

      {/* Ears */}
      <ellipse cx="31" cy="66" rx="7" ry="9" fill={SKIN} stroke={INK} strokeWidth="3" />
      <ellipse cx="109" cy="66" rx="7" ry="9" fill={SKIN} stroke={INK} strokeWidth="3" />

      {/* Head */}
      <ellipse cx="70" cy="64" rx="39" ry="38" fill={SKIN} stroke={INK} strokeWidth="3" />

      {/* Side-swept quiff */}
      <path
        d="M31 62 C27 34 44 18 66 17 C80 14 96 18 104 30 C110 38 111 50 108 60 C103 50 97 44 90 42 C86 48 76 50 66 47 C56 50 46 50 40 46 C35 51 33 56 31 62 Z"
        fill={HAIR}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M62 24 C70 18 80 18 88 22" fill="none" stroke="#3a3a3e" strokeWidth="2.5" strokeLinecap="round" />

      {/* Eyebrows */}
      <path d="M43 50 Q50 46 57 49" fill="none" stroke={HAIR} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M83 49 Q90 46 97 50" fill="none" stroke={HAIR} strokeWidth="3.5" strokeLinecap="round" />

      {/* Glasses */}
      <rect x="38" y="55" width="25" height="20" rx="8" fill="#fff" fillOpacity="0.45" stroke={INK} strokeWidth="3.5" />
      <rect x="77" y="55" width="25" height="20" rx="8" fill="#fff" fillOpacity="0.45" stroke={INK} strokeWidth="3.5" />
      <path d="M63 63 Q70 59 77 63" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M38 62 L32 60 M102 62 L108 60" stroke={INK} strokeWidth="3" strokeLinecap="round" />

      {/* Blinking eyes */}
      <g className="avatar-eyes">
        <ellipse cx="50.5" cy="65" rx="3.6" ry="4.4" fill={INK} />
        <ellipse cx="89.5" cy="65" rx="3.6" ry="4.4" fill={INK} />
        <circle cx="52" cy="63.2" r="1.4" fill="#fff" />
        <circle cx="91" cy="63.2" r="1.4" fill="#fff" />
      </g>

      {/* Cheeks and smile */}
      <ellipse cx="42" cy="82" rx="6" ry="3.5" fill="#e1262d" opacity="0.3" />
      <ellipse cx="98" cy="82" rx="6" ry="3.5" fill="#e1262d" opacity="0.3" />
      <path d="M59 82 Q70 96 81 82 Z" fill="#7f1d1d" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M64 88 Q70 92 76 88" fill="none" stroke="#f87171" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

export default Avatar;
