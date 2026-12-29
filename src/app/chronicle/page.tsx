import { listChronicleEvents } from "@/lib/store";
import { ChronicleClient } from "@/components/chronicle/ChronicleClient";

export const dynamic = "force-dynamic";

export default async function ChroniclePage() {
  const events = await listChronicleEvents();
  return <ChronicleClient initialEvents={events} />;
}
