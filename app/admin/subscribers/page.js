import { readRecords } from "@/lib/storage";
import SubscribersManager from "../components/SubscribersManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Subscribers — Atelier Admin" };

export default async function AdminSubscribersPage() {
  const subscribers = await readRecords("newsletter.json");
  return (
    <SubscribersManager initialSubscribers={subscribers.reverse()} />
  );
}
