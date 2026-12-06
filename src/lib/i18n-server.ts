import { cookies } from "next/headers";
import { translate, type Lang } from "./i18n";

export const LANG_COOKIE = "lang";

export async function getLang(): Promise<Lang> {
  const store = await cookies();
  return store.get(LANG_COOKIE)?.value === "fr" ? "fr" : "en";
}

export async function getTranslator(): Promise<{
  lang: Lang;
  t: (key: string, vars?: Record<string, string | number>) => string;
}> {
  const lang = await getLang();
  return {
    lang,
    t: (key, vars) => translate(lang, key, vars),
  };
}
