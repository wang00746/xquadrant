import { listScienceItems } from "@/lib/store";
import { LabClient } from "@/components/lab/LabClient";

export const dynamic = "force-dynamic";

export default async function LabPage() {
  const items = await listScienceItems();
  return <LabClient initialItems={items} />;
}
