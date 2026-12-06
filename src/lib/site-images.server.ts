import { isPlaceholderFirebase } from "./firebase";
import { readLocalContent } from "./local-content";
import { getSiteImages, mergeSiteImages, type SiteImages } from "./site-images";

export async function getSiteImagesForPage(): Promise<SiteImages> {
  if (!isPlaceholderFirebase) {
    return getSiteImages();
  }

  const local = await readLocalContent();
  return mergeSiteImages(local.siteImages);
}
