interface GiftIllustrationProps {
  className?: string;
  label?: string;
  category?: string;
  title?: string;
}

type IllustrationKind =
  | "floral"
  | "hamper"
  | "pen"
  | "watch"
  | "fragrance"
  | "wellness"
  | "romantic"
  | "gift";

function resolveIllustrationKind(category = "", title = ""): IllustrationKind {
  const text = `${category} ${title}`.toLowerCase();
  if (/\b(flower|bouquet|rose|lilies|marigold|tulip)\b/.test(text)) return "floral";
  if (/\b(pen|fountain|rollerball|executive)\b/.test(text)) return "pen";
  if (/\b(watch)\b/.test(text)) return "watch";
  if (/\b(candle|perfume|fragrance|scent|aroma)\b/.test(text)) return "fragrance";
  if (/\b(wellness|self-care|fitness|skincare|bath|tea|oil)\b/.test(text)) return "wellness";
  if (/\b(hamper|festive)\b/.test(text)) return "hamper";
  if (/\b(romantic|couple|chocolate|star map|story book|letters|bracelet|mug|keepsake)\b/.test(text)) {
    return "romantic";
  }
  return "gift";
}

export function GiftIllustration({
  className = "h-16 w-16",
  label = "Gift illustration",
  category = "",
  title = "",
}: GiftIllustrationProps) {
  const kind = resolveIllustrationKind(category, title);

  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`text-[#6B1D3B] dark:text-[#E07A9B] ${className}`}
      role="img"
      aria-label={label}
    >
      {/* Subtle champagne-gold halo */}
      <circle
        cx="44"
        cy="44"
        r="34"
        stroke="#B08D57"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {kind === "floral" && (
        <>
          <path d="M44 68V34" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M44 54C36 52 31 46 31 39C37 40 42 45 44 54Z" stroke="#B08D57" strokeWidth="1.5" fill="currentColor" fillOpacity="0.06" />
          <path d="M44 50C52 48 57 42 57 35C51 36 46 41 44 50Z" stroke="#B08D57" strokeWidth="1.5" fill="currentColor" fillOpacity="0.06" />
          <circle cx="44" cy="28" r="9" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.06" />
          <path d="M37 26C39 22 49 22 51 26C48 31 40 31 37 26Z" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="31" cy="31" r="5" stroke="currentColor" strokeWidth="1.4" fill="currentColor" fillOpacity="0.05" />
          <circle cx="57" cy="31" r="5" stroke="currentColor" strokeWidth="1.4" fill="currentColor" fillOpacity="0.05" />
          <path d="M35 60H53L50 68H38L35 60Z" stroke="currentColor" strokeWidth="1.5" fill="#B08D57" fillOpacity="0.16" />
        </>
      )}

      {kind === "pen" && (
        <>
          <path
            d="M57 21L67 31L36 62L23 65L26 52L57 21Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.06"
          />
          <path d="M49 29L59 39" stroke="#B08D57" strokeWidth="1.6" />
          <path d="M26 52L36 62" stroke="#B08D57" strokeWidth="1.5" />
          <path d="M23 65L29 59" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M62 18L63.5 21.5L67 23L63.5 24.5L62 28L60.5 24.5L57 23L60.5 21.5L62 18Z" fill="#B08D57" />
        </>
      )}

      {kind === "watch" && (
        <>
          <rect x="37" y="15" width="14" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.5" fill="#B08D57" fillOpacity="0.14" />
          <rect x="37" y="59" width="14" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.5" fill="#B08D57" fillOpacity="0.14" />
          <circle cx="44" cy="44" r="16" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.06" />
          <circle cx="44" cy="44" r="12" stroke="#B08D57" strokeWidth="1.2" />
          <path d="M44 36V44L50 47" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === "fragrance" && (
        <>
          <rect x="31" y="34" width="26" height="32" rx="5" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.06" />
          <rect x="36" y="42" width="16" height="14" rx="2" stroke="#B08D57" strokeWidth="1.3" fill="#B08D57" fillOpacity="0.14" />
          <rect x="39" y="25" width="10" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.08" />
          <path d="M44 19C44 19 47 21.5 47 23.5C47 25.1 45.7 26 44 26C42.3 26 41 25.1 41 23.5C41 21.5 44 19 44 19Z" stroke="#B08D57" strokeWidth="1.4" fill="#B08D57" fillOpacity="0.28" />
        </>
      )}

      {kind === "wellness" && (
        <>
          <rect x="34" y="32" width="20" height="34" rx="6" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.06" />
          <rect x="39" y="24" width="10" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.08" />
          <path d="M44 54C39 50 38 43 44 38C50 43 49 50 44 54Z" stroke="#B08D57" strokeWidth="1.5" fill="#B08D57" fillOpacity="0.18" />
          <path d="M44 38V54" stroke="#B08D57" strokeWidth="1.2" />
        </>
      )}

      {kind === "hamper" && (
        <>
          <path d="M22 42H66L61 68H27L22 42Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill="currentColor" fillOpacity="0.06" />
          <rect x="19" y="34" width="50" height="8" rx="3" stroke="currentColor" strokeWidth="1.6" fill="#B08D57" fillOpacity="0.14" />
          <path d="M44 34V68" stroke="#B08D57" strokeWidth="1.6" />
          <path d="M44 34C38 34 32 30 32 25.5C32 22.5 34.5 20.5 37.5 20.5C41.5 20.5 44 26.5 44 34Z" stroke="#B08D57" strokeWidth="1.5" fill="currentColor" fillOpacity="0.05" />
          <path d="M44 34C50 34 56 30 56 25.5C56 22.5 53.5 20.5 50.5 20.5C46.5 20.5 44 26.5 44 34Z" stroke="#B08D57" strokeWidth="1.5" fill="currentColor" fillOpacity="0.05" />
        </>
      )}

      {kind === "romantic" && (
        <>
          <path
            d="M44 65C44 65 23 52 23 36.5C23 29.5 28.5 24 35.2 24C39.6 24 42.4 26.4 44 29.5C45.6 26.4 48.4 24 52.8 24C59.5 24 65 29.5 65 36.5C65 52 44 65 44 65Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.07"
          />
          <path
            d="M44 57C44 57 30 47.5 30 37.2C30 33 33.2 30 37.2 30C40.2 30 42.5 31.8 44 34.5C45.5 31.8 47.8 30 50.8 30C54.8 30 58 33 58 37.2C58 47.5 44 57 44 57Z"
            stroke="#B08D57"
            strokeWidth="1.25"
            strokeDasharray="3 3"
          />
          <path d="M66 21L67.3 24.2L70.5 25.5L67.3 26.8L66 30L64.7 26.8L61.5 25.5L64.7 24.2L66 21Z" fill="#B08D57" />
        </>
      )}

      {kind === "gift" && (
        <>
          <rect x="22" y="38" width="44" height="30" rx="4.5" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.06" />
          <rect x="18" y="29" width="52" height="10" rx="3" stroke="currentColor" strokeWidth="1.6" fill="#B08D57" fillOpacity="0.14" />
          <path d="M44 29V68" stroke="#B08D57" strokeWidth="1.6" />
          <path d="M44 29C39 29 32 25.5 32 21C32 18 34.5 16 37.5 16C41.5 16 44 22 44 29Z" stroke="#B08D57" strokeWidth="1.5" fill="currentColor" fillOpacity="0.05" />
          <path d="M44 29C49 29 56 25.5 56 21C56 18 53.5 16 50.5 16C46.5 16 44 22 44 29Z" stroke="#B08D57" strokeWidth="1.5" fill="currentColor" fillOpacity="0.05" />
        </>
      )}
    </svg>
  );
}
