// The "S." monogram, the same mark as the favicon. Stands in wherever the site speaks for Swapnil.
const Mark = ({ className = "h-8 w-8" }) => (
  <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="#111111" />
    <text x="13" y="47" fontFamily="Inter, Helvetica, Arial, sans-serif" fontSize="42" fontWeight="700" fill="#FFFFFF">
      S
    </text>
    <circle cx="47" cy="43" r="5" fill="#E1262D" />
  </svg>
);

export default Mark;
