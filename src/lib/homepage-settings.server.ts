import { isPlaceholderFirebase } from "./firebase";
import { readLocalContent } from "./local-content";
import { getHomepageSettings, mergeHomepageSettings } from "./homepage-settings";
import type { HomepageSettings } from "./types";

export async function getHomepageSettingsForPage(): Promise<HomepageSettings> {
  if (!isPlaceholderFirebase) {
    return getHomepageSettings();
  }

  const local = await readLocalContent();
  return mergeHomepageSettings(local.homepage as never);
}
