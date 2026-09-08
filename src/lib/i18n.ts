import React, { createContext, useContext, useEffect, useMemo, useState, useRef } from "react";
import { DICT_RU } from "./dicts-ru";
import { DICT_TR, DICT_KK, DICT_KAA } from "./dicts-trkk";
import { DICT_UZ } from "./dicts-uz";
import { DICT_EN } from "./dicts-en";
import translations from "../locales/translations.json";

/* Markazlashtirilgan menyu/umumiy kalitlar translations.json dan olinadi */
const MENU: Record<string, Record<string, string>> = translations as Record<string, Record<string, string>>;

export type Lang = "uz" | "kaa" | "kk" | "tr" | "en" | "ru";
export type Theme = "light" | "dark";

export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: "uz", label: "O'zbekcha", short: "UZ" },
  { code: "kaa", label: "Qaraqalpaqsha", short: "QQ" },
  { code: "kk", label: "Қазақша", short: "KZ" },
  { code: "tr", label: "Türkçe", short: "TR" },
  { code: "en", label: "English", short: "EN" },
  { code: "ru", label: "Русский", short: "RU" },
];

// Barcha lug'atlarni (sahifalar + menyu/brending) bitta yagona manzilga birlashtirish
// Bu har xil fayllardagi dublikat yoki qarama-qarshi tarjimalarni bartaraf qiladi
const ALL_DICTS: Record<Lang, Record<string, string>> = {
  uz: { ...DICT_UZ, ...(MENU.uz || {}) },
  en: { ...DICT_EN, ...(MENU.en || {}) },
  ru: { ...DICT_RU, ...(MENU.ru || {}) },
  tr: { ...DICT_TR, ...(MENU.tr || {}) },
  kk: { ...DICT_KK, ...(MENU.kk || {}) },
  kaa: { ...DICT_KAA, ...(MENU.kaa || {}) },
};

const LOCALES: Record<Lang, string> = {
  uz: "uz-UZ",
  kaa: "uz-UZ",
  kk: "kk-KZ",
  tr: "tr-TR",
  en: "en-GB",
  ru: "ru-RU",
};

const TIME_WORDS: Record<Lang, [string, string, string, string]> = {
  uz: ["hozirgina", "daqiqa oldin", "soat oldin", "kun oldin"],
  kaa: ["házirgina", "minut aldın", "saat aldın", "kún aldın"],
  kk: ["жаңа ғана", "минут бұрын", "сағат бұрын", "күн бұрын"],
  tr: ["az önce", "dakika önce", "saat önce", "gün önce"],
  en: ["just now", "min ago", "h ago", "d ago"],
  ru: ["только что", "минут назад", "часов назад", "дней назад"],
};

export interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  theme: Theme;
  setTheme: (t: Theme) => void;
  fmtDate: (iso: string) => string;
  fmtAgo: (iso: string) => string;
}

const Ctx = createContext<I18nCtx | null>(null);

function initTheme(): Theme {
  try {
    const saved = localStorage.getItem("kasbora_theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

function initLang(): Lang {
  try {
    const saved = localStorage.getItem("kasbora_lang") as Lang;
    if (saved && LANGS.some(l => l.code === saved)) return saved;
  } catch {
    /* ignore */
  }
  return "uz";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initLang);
  const [theme, setThemeState] = useState<Theme>(initTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem("kasbora_theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang === "kaa" ? "kaa" : lang;
    try {
      localStorage.setItem("kasbora_lang", lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const value = useMemo<I18nCtx>(() => {
    const curDict = ALL_DICTS[lang] || ALL_DICTS.uz;
    const masterUz = ALL_DICTS.uz;
    const t = (key: string): string => {
      if (!key) return "";
      return curDict[key] || masterUz[key] || key;
    };

    const fmtDate = (iso: string) => {
      try {
        return new Date(iso).toLocaleDateString(LOCALES[lang] || "uz-UZ", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      } catch {
        return new Date(iso).toLocaleDateString();
      }
    };

    const fmtAgo = (iso: string) => {
      const [wNow, wMin, wHour, wDay] = TIME_WORDS[lang] || TIME_WORDS.uz;
      const diff = Date.now() - new Date(iso).getTime();
      const m = Math.floor(diff / 60000);
      if (m < 1) return wNow;
      if (m < 60) return `${m} ${wMin}`;
      const h = Math.floor(m / 60);
      if (h < 24) return `${h} ${wHour}`;
      const d = Math.floor(h / 24);
      return `${d} ${wDay}`;
    };

    return {
      lang,
      setLang: setLangState,
      t,
      theme,
      setTheme: setThemeState,
      fmtDate,
      fmtAgo,
    };
  }, [lang, theme]);

  return React.createElement(Ctx.Provider, { value }, children);
}

export function useI18n(): I18nCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useI18n must be used inside I18nProvider");
  return c;
}

/* Til tanlash tugmasi (Pure TS / React.createElement bilan JSX xatolarini oldini oladi) */
export function LangSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const cur = LANGS.find(l => l.code === lang) || LANGS[0];

  const arrowSvg = React.createElement(
    "svg",
    {
      width: 10,
      height: 10,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2.5,
      strokeLinecap: "round",
    },
    React.createElement("path", { d: "M6 9l6 6 6-6" })
  );

  const triggerBtn = React.createElement(
    "button",
    {
      onClick: () => setOpen(!open),
      "aria-label": t("Til"),
      "aria-expanded": open,
      className:
        "h-9 px-2.5 rounded-lg border-[1.5px] border-ink bg-cream flex items-center gap-1.5 font-bold text-[12px] btn-press hover:bg-lime-soft transition-colors",
    },
    React.createElement("span", { className: "font-mono" }, cur.short),
    arrowSvg
  );

  const dropdown = open
    ? React.createElement(
        "div",
        {
          className:
            "absolute right-0 top-full mt-1.5 w-44 rounded-xl border-[1.5px] border-ink bg-paper shadow-[3px_3px_0_0_#14201A] p-1.5 z-50 anim-pop",
        },
        LANGS.map(l =>
          React.createElement(
            "button",
            {
              key: l.code,
              onClick: () => {
                setLang(l.code);
                setOpen(false);
              },
              className: `w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[12.5px] font-semibold transition-colors ${
                l.code === lang ? "bg-pine text-cream" : "hover:bg-lime-soft text-ink"
              }`,
            },
            React.createElement("span", null, l.label),
            React.createElement(
              "span",
              { className: `font-mono text-[11px] ${l.code === lang ? "text-cream/80" : "text-ink-soft"}` },
              l.short
            )
          )
        )
      )
    : null;

  return React.createElement("div", { ref, className: `relative ${className}` }, triggerBtn, dropdown);
}

/* Tun/Yorug' rejim almashgich (Pure TS) */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, setTheme, t } = useI18n();
  const dark = theme === "dark";

  const sunIcon = React.createElement(
    "svg",
    {
      width: 16,
      height: 16,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: "text-sun",
    },
    React.createElement("circle", { cx: 12, cy: 12, r: 4 }),
    React.createElement("path", {
      d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41",
    })
  );

  const moonIcon = React.createElement(
    "svg",
    {
      width: 15,
      height: 15,
      viewBox: "0 0 24 24",
      fill: "currentColor",
      stroke: "none",
      className: "text-ink",
    },
    React.createElement("path", { d: "M20 13.5A8.5 8.5 0 0 1 10.5 4a8.5 8.5 0 1 0 9.5 9.5z" })
  );

  return React.createElement(
    "button",
    {
      onClick: () => setTheme(dark ? "light" : "dark"),
      "aria-label": dark ? t("Yorug' rejim") : t("Tun rejimi"),
      title: dark ? t("Yorug' rejim") : t("Tun rejimi"),
      className: `relative w-9 h-9 rounded-lg border-[1.5px] border-ink bg-cream flex items-center justify-center btn-press hover:bg-lime-soft transition-colors ${className}`,
    },
    dark ? sunIcon : moonIcon
  );
}

/* Birlashtirilgan kontrollerlar (Pure TS) */
export function LocaleControls({ className = "" }: { className?: string }) {
  return React.createElement(
    "div",
    { className: `flex items-center gap-1.5 ${className}` },
    React.createElement(LangSwitcher, null),
    React.createElement(ThemeToggle, null)
  );
}
