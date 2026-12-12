import imagesRegistry from '../../content/images.json';

export type ImageSlotKey = keyof typeof imagesRegistry.slots;

export interface SiteImageEntry {
  file: string;
  alt: string;
}

/**
 * Central Image Slot Registry
 * Every image on the site maps through this single config backed by /content/images.json
 * and /public/images/. Replacing any same-name file in /public/images/ updates the slot automatically.
 */
export const SITE_IMAGES: Record<ImageSlotKey, SiteImageEntry> = imagesRegistry.slots;

export function getImageSlot(slot: string): SiteImageEntry {
  if (slot in SITE_IMAGES) {
    return SITE_IMAGES[slot as ImageSlotKey];
  }
  // Support direct custom uploaded paths (e.g., from Decap CMS /images/uploads/...)
  if (slot.startsWith('/') || slot.startsWith('http')) {
    return {
      file: slot,
      alt: 'Smart Automation by Emon — Garments Accessories & Automation Visual',
    };
  }
  return SITE_IMAGES.workHangTag;
}
