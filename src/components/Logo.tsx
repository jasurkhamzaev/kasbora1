import React, { useId } from "react";
import { useI18n } from "../lib/i18n";

export interface KasboraLogoProps {
  height?: number;
  light?: boolean;
  showSubtitle?: boolean;
  subtitleText?: string;
  className?: string;
}

/**
 * KASBORA Mark (Logotip belgisi)
 * - Inson (odam-nuqta): talaba / nomzod (#0B5FFF)
 * - O'sish: 45° yuqoriga yo'nalgan delta samolyot / strelka (#0B5FFF -> #00D9C0)
 * - K harfi: vertikal ko'k bar, aylanuvchi feruza lenta (#00D9C0) va binafsha aksent shox (#6C5CE7)
 */
export function KasboraMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/[:]/g, "");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="KASBORA Mark"
      className={className}
      style={{ display: "block", shapeRendering: "geometricPrecision" }}
    >
      <defs>
        {/* Vertikal bar gradient: Asosiy Ko'k (#0B5FFF) */}
        <linearGradient id={`stem_${id}`} x1="12" y1="6" x2="12" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B5FFF" />
          <stop offset="0.6" stopColor="#084BDB" />
          <stop offset="1" stopColor="#0537A8" />
        </linearGradient>

        {/* Feruza lenta: Pastki chapdan yuqori o'ngga (#00D9C0 -> #0B5FFF) */}
        <linearGradient id={`ribbon_${id}`} x1="8" y1="52" x2="48" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00D9C0" />
          <stop offset="0.45" stopColor="#00B8D9" />
          <stop offset="0.85" stopColor="#0B5FFF" />
        </linearGradient>

        {/* Pastki o'ng shox: Ko'kdan Aksent Binafshaga (#0B5FFF -> #6C5CE7) */}
        <linearGradient id={`leg_${id}`} x1="26" y1="33" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B5FFF" />
          <stop offset="0.6" stopColor="#5E43E2" />
          <stop offset="1" stopColor="#6C5CE7" />
        </linearGradient>

        {/* Odam-nuqta gradient */}
        <linearGradient id={`head_${id}`} x1="33" y1="8" x2="42" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B5FFF" />
          <stop offset="1" stopColor="#00A2FF" />
        </linearGradient>

        {/* Samolyot / O'sish strelkasi gradient */}
        <linearGradient id={`arrow_${id}`} x1="44" y1="4" x2="58" y2="14" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00D9C0" />
          <stop offset="1" stopColor="#0B5FFF" />
        </linearGradient>

        </defs>

      {/* Vertikal Bar (Pill) */}
      <rect x="7" y="6" width="12" height="52" rx="6" fill={`url(#stem_${id})`} />

      {/* Pastki-o'ng binafsha diagonal shox */}
      <path
        d="M24 33.5 C 31 38, 43 47, 54 55.5"
        stroke={`url(#leg_${id})`}
        strokeWidth="11"
        strokeLinecap="round"
      />

      {/* Dinamik Feruza lenta (Pastki chapdan vertikal barga aylanib, yuqori o'ngga) */}
      <path
        d="M8 50 C 7 42, 13 35, 23 33.5 C 31.5 32, 38.5 24.5, 45 15.5"
        stroke={`url(#ribbon_${id})`}
        strokeWidth="10.5"
        strokeLinecap="round"
      />

      {/* Odam-nuqta (Talaba / Inson) */}
      <circle cx="37" cy="13.5" r="5.2" fill={`url(#head_${id})`} />

      {/* O'sish / Maqsad: 45° yo'nalgan delta qog'oz samolyot */}
      <path
        d="M48.5 3 L57.5 12 L43 8.5 Z"
        fill={`url(#arrow_${id})`}
      />
      <path
        d="M48.5 3 L50.5 8.5 L43 8.5 Z"
        fill="#00B8D9"
        opacity="0.85"
      />
    </svg>
  );
}

/**
 * KASBORA App Icon (Squircle formatida ilova ikonka)
 * iOS / Android / PWA uslubida
 */
export function KasboraAppIcon({ size = 56, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/[:]/g, "");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="KASBORA App Icon"
      className={className}
      style={{ display: "block", shapeRendering: "geometricPrecision" }}
    >
      <defs>
        <radialGradient id={`bg_${id}`} cx="50%" cy="30%" r="70%">
          <stop stopColor="#142145" />
          <stop offset="0.6" stopColor="#0A0E1F" />
          <stop offset="1" stopColor="#060914" />
        </radialGradient>
        <linearGradient id={`border_${id}`} x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B5FFF" stopOpacity="0.4" />
          <stop offset="0.5" stopColor="#00D9C0" stopOpacity="0.2" />
          <stop offset="1" stopColor="#6C5CE7" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {/* Squircle Fon */}
      <rect x="2" y="2" width="76" height="76" rx="18" fill={`url(#bg_${id})`} stroke={`url(#border_${id})`} strokeWidth="1.5" />

      {/* Ichki mark */}
      <g transform="translate(8, 8)">
        <KasboraMark size={64} />
      </g>
    </svg>
  );
}

/**
 * KASBORA To'liq Logotipi (Lockup: [K Mark] + KASB[Compass O]RA + Shior)
 * - "O" harfi ichida 45° kompas strelkasi
 * - Shior: Til bo'yicha dinamik o'zgaradi (O'RGAN • AMAL QIL • ISHGA QABUL BO'L)
 */
export function KasboraLogo({
  height = 36,
  light = false,
  showSubtitle = false,
  subtitleText,
  className = "",
}: KasboraLogoProps) {
  const id = useId().replace(/[:]/g, "");
  let defaultSlogan = "O'RGAN • AMAL QIL • ISHGA QABUL BO'L";
  try {
    const { t } = useI18n();
    defaultSlogan = t("slogan") || defaultSlogan;
  } catch {
    /* ignore agar Provider'dan tashqarida bo'lsa */
  }
  const resolvedSubtitle = subtitleText || defaultSlogan;

  const word = light ? "#FFFFFF" : "#0A0E1F";
  const subColor = light ? "#94A3B8" : "#64748B";

  // viewBox o'lchamlari
  const viewBoxWidth = showSubtitle ? 328 : 310;
  const viewBoxHeight = showSubtitle ? 78 : 64;
  const calculatedWidth = (viewBoxWidth / viewBoxHeight) * height;

  return (
    <svg
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      height={height}
      width={calculatedWidth}
      className={className}
      role="img"
      aria-label="KASBORA"
      style={{ display: "block", shapeRendering: "geometricPrecision", textRendering: "geometricPrecision" }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Vertikal Bar Gradient */}
        <linearGradient id={`st_${id}`} x1="12" y1="6" x2="12" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B5FFF" />
          <stop offset="0.6" stopColor="#084BDB" />
          <stop offset="1" stopColor="#0537A8" />
        </linearGradient>

        {/* Feruza Lenta Gradient */}
        <linearGradient id={`rb_${id}`} x1="8" y1="52" x2="48" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00D9C0" />
          <stop offset="0.45" stopColor="#00B8D9" />
          <stop offset="0.85" stopColor="#0B5FFF" />
        </linearGradient>

        {/* Pastki o'ng shox Gradient */}
        <linearGradient id={`lg_${id}`} x1="26" y1="33" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B5FFF" />
          <stop offset="0.6" stopColor="#5E43E2" />
          <stop offset="1" stopColor="#6C5CE7" />
        </linearGradient>

        {/* Odam-nuqta Gradient */}
        <linearGradient id={`hd_${id}`} x1="33" y1="8" x2="42" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B5FFF" />
          <stop offset="1" stopColor="#00A2FF" />
        </linearGradient>

        {/* Samolyot Gradient */}
        <linearGradient id={`ar_${id}`} x1="44" y1="4" x2="58" y2="14" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00D9C0" />
          <stop offset="1" stopColor="#0B5FFF" />
        </linearGradient>

        {/* Kompas feruza strelkasi */}
        <linearGradient id={`cmp_${id}`} x1="225" y1="37" x2="236" y2="25" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00D9C0" />
          <stop offset="1" stopColor="#00B8D9" />
        </linearGradient>
      </defs>

      {/* ===== K MARK QISMI ===== */}
      <g transform="translate(0, 0)">
        {/* Vertikal Bar (Pill) */}
        <rect x="7" y="6" width="12" height="52" rx="6" fill={`url(#st_${id})`} />

        {/* Pastki-o'ng binafsha shox */}
        <path
          d="M24 33.5 C 31 38, 43 47, 54 55.5"
          stroke={`url(#lg_${id})`}
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Feruza lenta */}
        <path
          d="M8 50 C 7 42, 13 35, 23 33.5 C 31.5 32, 38.5 24.5, 45 15.5"
          stroke={`url(#rb_${id})`}
          strokeWidth="10.5"
          strokeLinecap="round"
        />

        {/* Odam-nuqta */}
        <circle cx="37" cy="13.5" r="5.2" fill={`url(#hd_${id})`} />

        {/* Samolyot / Strelka */}
        <path d="M48.5 3 L57.5 12 L43 8.5 Z" fill={`url(#ar_${id})`} />
        <path d="M48.5 3 L50.5 8.5 L43 8.5 Z" fill="#00B8D9" opacity="0.85" />
      </g>

      {/* ===== KASBORA WORDMARK QISMI ===== */}
      <g fill={word} fontFamily="'Montserrat','Inter','Manrope',system-ui,sans-serif" fontWeight="800" fontSize="37" letterSpacing="1.5">
        {/* KASB */}
        <text x="75" y="44.5" style={{ textAnchor: "start" }}>KASB</text>

        {/* Kompas "O" */}
        <g transform="translate(227, 32)">
          {/* Tashqi aylanasi */}
          <circle cx="0" cy="0" r="14" fill="none" stroke={word} strokeWidth="6" />

          {/* 45° diagonal Kompas strelkasi (↗ shimoli-sharq) */}
          <line
            x1="-5"
            y1="5"
            x2="5.5"
            y2="-5.5"
            stroke={`url(#cmp_${id})`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Strelka uchi */}
          <polygon
            points="6.5,-6.5 1,-6.5 6.5,-1"
            fill="#00D9C0"
          />
        </g>

        {/* RA */}
        <text x="251" y="44.5" style={{ textAnchor: "start" }}>RA</text>
      </g>

      {/* ===== Ixtiyoriy Shior (Subtitle) ===== */}
      {showSubtitle && (
        <text
          x="193"
          y="71"
          fill={subColor}
          fontFamily="'JetBrains Mono','Montserrat',monospace"
          fontWeight="700"
          fontSize="9"
          letterSpacing="2.8"
          textAnchor="middle"
        >
          {resolvedSubtitle}
        </text>
      )}
    </svg>
  );
}

/**
 * KASBORA Brend kartasi / Lockup (Tegline bilan birga)
 */
export function KasboraLockup({
  light = true,
  className = "",
}: {
  light?: boolean;
  className?: string;
}) {
  let tagline = "Sen o'rgansan — endi kasbing seni topadi!";
  try {
    const { t } = useI18n();
    tagline = t("tagline") || tagline;
  } catch {
    /* ignore */
  }

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <KasboraLogo height={38} light={light} showSubtitle />
      <span className="text-[12px] font-medium text-ink-soft tracking-wide">
        {tagline}
      </span>
    </div>
  );
}
