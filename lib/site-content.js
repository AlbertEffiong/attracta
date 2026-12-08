import { campaignSlides as seedCampaigns } from "./products";
import { refreshLegacyImageUrl } from "./legacy-images";
import { readRecords, writeRecords } from "./storage";

const CONTENT_FILE = "site-content.json";

const defaults = {
  hero: {
    eyebrow: "Attracta Couture — Abuja",
    titleLead: "Quietly",
    titleEmphasis: "extraordinary.",
    lede:
      "Bespoke clothing, considered tailoring and ready-to-wear pieces, made with care in Abuja."
  },
  campaigns: seedCampaigns
};

export async function getSiteContent() {
  const rows = await readRecords(CONTENT_FILE);
  const parsed = rows[0] || {};
  const campaigns =
    Array.isArray(parsed.campaigns) && parsed.campaigns.length
      ? parsed.campaigns
      : defaults.campaigns;

  return {
    hero: { ...defaults.hero, ...(parsed.hero || {}) },
    campaigns: campaigns.map((campaign) => ({
      ...campaign,
      image: refreshLegacyImageUrl(campaign.image)
    }))
  };
}

export async function saveSiteContent(content) {
  await writeRecords(CONTENT_FILE, [content]);
  return content;
}

export const defaultSiteContent = defaults;