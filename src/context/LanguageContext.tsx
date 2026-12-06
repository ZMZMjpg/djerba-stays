"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { translate, type Lang } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => key,
});

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const router = useRouter();

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      document.cookie = "lang=" + next + "; path=/; max-age=31536000; samesite=lax";
      document.documentElement.lang = next;
      router.refresh();
    },
    [router]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang, setLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}

export function LanguageSwitcher({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const { lang, setLang } = useLang();

  return (
    <div
      className={
        "inline-flex items-center rounded-full border p-0.5 " +
        (tone === "dark" ? "border-cream/25" : "border-ink/10") +
        " " +
        className
      }
    >
      {(["en", "fr"] as Lang[]).map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            className={
              "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 " +
              (active
                ? tone === "dark"
                  ? "bg-cream text-djerba"
                  : "bg-djerba text-cream"
                : tone === "dark"
                  ? "text-cream/65 hover:text-cream"
                  : "text-ink/50 hover:text-ink")
            }
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
