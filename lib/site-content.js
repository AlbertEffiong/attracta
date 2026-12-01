import { promises as fs } from "fs";
import path from "path";
import { campaignSlides as seedCampaigns } from "./products";

const CONTENT_FILE = "site-content.json";
const CONTENT_PATH = path.join(process.cwd(), "data", CONTENT_FILE);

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
  try {
    const raw = await fs.readFile(CONTENT_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      hero: { ...defaults.hero, ...(parsed.hero || {}) },
      campaigns: Array.isArray(parsed.campaigns) && parsed.campaigns.length
        ? parsed.campaigns
        : defaults.campaigns
    };
  } catch {
    await saveSiteContent(defaults);
    return defaults;
  }
}

export async function saveSiteContent(content) {
  await fs.mkdir(path.dirname(CONTENT_PATH), { recursive: true });
  await fs.writeFile(CONTENT_PATH, JSON.stringify(content, null, 2), "utf8");
  return content;
}

export const defaultSiteContent = defaults;
