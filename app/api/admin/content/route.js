import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { getSiteContent, saveSiteContent } from "@/lib/site-content";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json(await getSiteContent());
}

export async function PUT(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "We could not read the content." }, { status: 400 });
  }

  const hero = body.hero || {};
  const content = {
    hero: {
      eyebrow: String(hero.eyebrow || "").trim().slice(0, 120),
      titleLead: String(hero.titleLead || "").trim().slice(0, 60),
      titleEmphasis: String(hero.titleEmphasis || "").trim().slice(0, 60),
      lede: String(hero.lede || "").trim().slice(0, 600)
    },
    campaigns: (Array.isArray(body.campaigns) ? body.campaigns : [])
      .slice(0, 12)
      .map((slide) => ({
        eyebrow: String(slide.eyebrow || "").trim().slice(0, 120),
        title: String(slide.title || "").trim().slice(0, 160),
        copy: String(slide.copy || "").trim().slice(0, 600),
        cta: String(slide.cta || "").trim().slice(0, 80),
        href: String(slide.href || "/shop").trim().slice(0, 200),
        image: String(slide.image || "").trim().slice(0, 500)
      }))
  };

  if (
    !content.hero.titleLead ||
    !content.hero.titleEmphasis ||
    !content.campaigns.length
  ) {
    return NextResponse.json(
      { error: "Please complete the headline and at least one campaign." },
      { status: 400 }
    );
  }

  await saveSiteContent(content);
  return NextResponse.json(content);
}
