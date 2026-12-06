// Official logos, shown unaltered on a white chip so they read on dark and light cards.
// Trademarks belong to their owners; the footer says so.
const base = import.meta.env.BASE_URL;

export const logos = {
  upi: { file: "upi.svg", alt: "UPI" },
  alipay: { file: "alipay.svg", alt: "Alipay" },
  pix: { file: "pix.svg", alt: "Pix" },
  mpesa: { file: "mpesa.svg", alt: "M-Pesa" },
  visa: { file: "visa.svg", alt: "Visa" },
  mastercard: { file: "mastercard.svg", alt: "Mastercard" },
  fednow: { file: "fednow.png", alt: "FedNow" },
  wechat: { file: "wechat.svg", alt: "WeChat Pay" },
  sepa: { file: "sepa.svg", alt: "SEPA" },
  uber: { file: "uber.svg", alt: "Uber" },
  swiggy: { file: "swiggy.svg", alt: "Swiggy" },
  zomato: { file: "zomato.svg", alt: "Zomato" },
  paytm: { file: "paytm.svg", alt: "Paytm" },
  razorpay: { file: "razorpay.svg", alt: "Razorpay" },
  payu: { file: "payu.svg", alt: "PayU" },
  blinkit: { file: "blinkit.svg", alt: "Blinkit" },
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
        <img key={k} src={`${base}logos/${logos[k].file}`} alt={logos[k].alt} loading="lazy" decoding="async" className="w-auto max-w-[5.5rem] object-contain" />
      ))}
    </span>
  );
};

export default BrandLogo;
