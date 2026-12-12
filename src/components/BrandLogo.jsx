// Official logos, shown unaltered on a white chip so they read on dark and light cards.
// Trademarks belong to their owners; the footer says so.
const base = import.meta.env.BASE_URL;

export const logos = {
  upi: { file: "upi.svg", alt: "UPI", w: 131, h: 46 },
  alipay: { file: "alipay.svg", alt: "Alipay", w: 24, h: 24 },
  pix: { file: "pix.svg", alt: "Pix", w: 24, h: 24 },
  mpesa: { file: "mpesa.svg", alt: "M-Pesa", w: 512, h: 273 },
  visa: { file: "visa.svg", alt: "Visa", w: 24, h: 24 },
  mastercard: { file: "mastercard.svg", alt: "Mastercard", w: 152, h: 94 },
  fednow: { file: "fednow.webp", alt: "FedNow", w: 172, h: 56 },
  wechat: { file: "wechat.svg", alt: "WeChat Pay", w: 24, h: 24 },
  sepa: { file: "sepa.svg", alt: "SEPA", w: 24, h: 24 },
  uber: { file: "uber.svg", alt: "Uber", w: 24, h: 24 },
  swiggy: { file: "swiggy.svg", alt: "Swiggy", w: 24, h: 24 },
  zomato: { file: "zomato.svg", alt: "Zomato", w: 24, h: 24 },
  paytm: { file: "paytm.svg", alt: "Paytm", w: 24, h: 24 },
  razorpay: { file: "razorpay.svg", alt: "Razorpay", w: 24, h: 24 },
  payu: { file: "payu.svg", alt: "PayU", w: 289, h: 144 },
  blinkit: { file: "blinkit.svg", alt: "Blinkit", w: 24, h: 24 },
};

// Which logos stand for a payment system or brand.
export const logosFor = {
  upi: ["upi"],
  alipay: ["alipay"],
  pix: ["pix"],
  mpesa: ["mpesa"],
  cards: ["visa", "mastercard"],
  fednow: ["fednow"],
  "WeChat Pay": ["wechat"],
  "SEPA Instant": ["sepa"],
  Uber: ["uber"],
  Swiggy: ["swiggy"],
  Zomato: ["zomato"],
  Paytm: ["paytm"],
  Razorpay: ["razorpay"],
  PayU: ["payu"],
  Blinkit: ["blinkit"],
};

// w and h give each logo its proportions up front, so the page does not jump while they load.
const sizes = {
  sm: "h-7 px-2 [&_img]:h-4",
  md: "h-9 px-3 [&_img]:h-5",
  lg: "h-11 px-3.5 [&_img]:h-7",
};

const BrandLogo = ({ id, size = "md", className = "" }) => {
  const keys = logosFor[id];
  if (!keys) return null;
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 rounded-lg bg-white ring-1 ring-black/5 ${sizes[size]} ${className}`}>
      {keys.map((k) => (
        <img key={k} src={`${base}logos/${logos[k].file}`} alt={logos[k].alt} width={logos[k].w} height={logos[k].h} loading="lazy" decoding="async" className="w-auto max-w-[5.5rem] object-contain" />
      ))}
    </span>
  );
};

export default BrandLogo;
