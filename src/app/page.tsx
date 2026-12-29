import { getStorageStatus, listAiModels } from "@/lib/store";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [models, status] = await Promise.all([listAiModels(), getStorageStatus()]);
  return <HomeClient initialModels={models} storageMode={status.mode} />;
}
