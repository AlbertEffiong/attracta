import { readRecords } from "@/lib/storage";
import MessagesManager from "../components/MessagesManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages — Atelier Admin" };

export default async function AdminMessagesPage() {
  const messages = (await readRecords("contact.json")).map((message, index) => ({
    ...message,
    _index: index
  }));
  return <MessagesManager initialMessages={messages.reverse()} />;
}
