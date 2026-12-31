/**
 * Maps database `image_name` or plant names to copied local assets under /assets/.
 * Handles naming differences between MySQL `crops.image_name` (e.g. `crop_mint`)
 * and Android drawable filenames (e.g. `mint.png`).
 */
const assetOverrides: Record<string, string> = {
  crop_chili: 'chili.png',
  crop_cucumber: 'cucumber.png',
  crop_beans: 'beans.png',
  crop_mint: 'mint.png',
  crop_tulsi: 'tulsi.png',
  crop_rose: 'rose.png',
  crop_ladiesfinger: 'ladies_finger.png',
  crop_coriander: 'coriander.png',
  crop_sunflower: 'sunflower.png',
  'ladies finger': 'ladies_finger.png',
  'bottle gourd': 'bottle_gourd.png',
  'curry leaves': 'curry_leaves.png',
  'mustard greens': 'mustard_greens.png',
  'swiss chard': 'swiss_chard.png',
  radish: 'radish.png',
  raddish: 'crop_raddish.png',
};

export function getCropAssetUrl(imageName?: string | null, fallbackName?: string): string {
  const key = (imageName || fallbackName || '').trim().toLowerCase();
  if (!key) return '/assets/crops.png';

  if (assetOverrides[key]) {
    return `/assets/${assetOverrides[key]}`;
  }

  const normalized = key.replace(/\s+/g, '_');
  const hasExt = /\.[a-z0-9]{2,5}$/i.test(normalized);
  return `/assets/${hasExt ? normalized : `${normalized}.png`}`;
}

export function getPlantAssetUrl(plantName?: string | null): string {
  const key = (plantName || '').trim().toLowerCase();
  if (!key) return '/assets/crops.png';

  if (assetOverrides[key]) {
    return `/assets/${assetOverrides[key]}`;
  }

  return `/assets/${key.replace(/\s+/g, '_')}.png`;
}
