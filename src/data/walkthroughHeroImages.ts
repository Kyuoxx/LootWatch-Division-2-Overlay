// Auto-generated from The Division Wiki (Fandom MediaWiki API pageimages).
// Supplies lazy-loaded hero images for walkthrough guides, bosses, and Secret Hunters
// with 0 extra MB added to the installer.
export const WALKTHROUGH_HERO_IMAGES: Record<string, string> = {
  "buddy and lucy": "https://static.wikia.nocookie.net/thedivision/images/7/77/Budy.png/revision/latest/scale-to-width-down/420",
  "captain fieser": "https://static.wikia.nocookie.net/thedivision/images/f/f4/Screenshot_2020-10-15_054938.png/revision/latest/scale-to-width-down/420",
  "colonel morozova": "https://static.wikia.nocookie.net/thedivision/images/c/c3/F22kyl7cbma51.png/revision/latest/scale-to-width-down/420",
  "dark hours": "https://static.wikia.nocookie.net/thedivision/images/e/e2/Operation_Dark_Hours_TD2.png/revision/latest/scale-to-width-down/420",
  "dh-sec-3": "https://static.wikia.nocookie.net/thedivision/images/7/77/Budy.png/revision/latest/scale-to-width-down/420",
  "fieser": "https://static.wikia.nocookie.net/thedivision/images/f/f4/Screenshot_2020-10-15_054938.png/revision/latest/scale-to-width-down/420",
  "gray": "https://static.wikia.nocookie.net/thedivision/images/b/b7/Lieutenant_Gray.png/revision/latest/scale-to-width-down/420",
  "gray raid boss": "https://static.wikia.nocookie.net/thedivision/images/b/b7/Lieutenant_Gray.png/revision/latest/scale-to-width-down/420",
  "ih-sec-1": "https://static.wikia.nocookie.net/thedivision/images/b/b7/Lieutenant_Gray.png/revision/latest/scale-to-width-down/420",
  "ih-sec-2": "https://static.wikia.nocookie.net/thedivision/images/f/f4/Screenshot_2020-10-15_054938.png/revision/latest/scale-to-width-down/420",
  "ih-sec-3": "https://static.wikia.nocookie.net/thedivision/images/a/a8/Division-2-Furnace-Room.jpg/revision/latest/scale-to-width-down/420",
  "ih-sec-4": "https://static.wikia.nocookie.net/thedivision/images/c/c3/F22kyl7cbma51.png/revision/latest/scale-to-width-down/420",
  "iron horse": "https://static.wikia.nocookie.net/thedivision/images/a/ac/Operation_Iron_Horse_TD2.png/revision/latest/scale-to-width-down/420",
  "lieutenant gray": "https://static.wikia.nocookie.net/thedivision/images/b/b7/Lieutenant_Gray.png/revision/latest/scale-to-width-down/420",
  "major williams": "https://static.wikia.nocookie.net/thedivision/images/a/a8/Division-2-Furnace-Room.jpg/revision/latest/scale-to-width-down/420",
  "morozova": "https://static.wikia.nocookie.net/thedivision/images/c/c3/F22kyl7cbma51.png/revision/latest/scale-to-width-down/420",
  "operation dark hours": "https://static.wikia.nocookie.net/thedivision/images/e/e2/Operation_Dark_Hours_TD2.png/revision/latest/scale-to-width-down/420",
  "operation iron horse": "https://static.wikia.nocookie.net/thedivision/images/a/ac/Operation_Iron_Horse_TD2.png/revision/latest/scale-to-width-down/420",
  "paradise lost": "https://static.wikia.nocookie.net/thedivision/images/0/03/Meret_Estate.jpg/revision/latest/scale-to-width-down/420",
  "williams": "https://static.wikia.nocookie.net/thedivision/images/a/a8/Division-2-Furnace-Room.jpg/revision/latest/scale-to-width-down/420",
  "wright": "https://static.wikia.nocookie.net/thedivision/images/8/87/Wright_Keyart_%28HQ%29.png/revision/latest/scale-to-width-down/420",
};

function normalizeWalkthroughKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Looks up a lazy-loaded wiki hero image URL for a walkthrough section or mask. */
export function findWalkthroughHeroImage(
  sectionId?: string,
  sectionTitle?: string,
  maskReward?: string
): string | null {
  if (sectionId && WALKTHROUGH_HERO_IMAGES[sectionId]) {
    return WALKTHROUGH_HERO_IMAGES[sectionId];
  }
  for (const raw of [maskReward, sectionTitle]) {
    if (!raw) continue;
    const direct = WALKTHROUGH_HERO_IMAGES[normalizeWalkthroughKey(raw)];
    if (direct) return direct;
    const short = raw
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/^encounter\s*\d+\s*[:—-]\s*/i, '')
      .replace(/^boss\s*\d+\s*[:—-]\s*/i, '')
      .replace(/\s+mask$/i, '')
      .replace(/\s+hunter$/i, '')
      .trim();
    const byShort = WALKTHROUGH_HERO_IMAGES[normalizeWalkthroughKey(short)];
    if (byShort) return byShort;
    const byMask = WALKTHROUGH_HERO_IMAGES[normalizeWalkthroughKey(`${short} mask`)];
    if (byMask) return byMask;
  }
  return null;
}
