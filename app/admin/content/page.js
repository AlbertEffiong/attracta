import { getSiteContent } from "@/lib/site-content";
import ContentEditor from "../components/ContentEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Site content — Atelier Admin" };

export default async function AdminContentPage() {
  const content = await getSiteContent();
  return <ContentEditor initialContent={content} />;
}
