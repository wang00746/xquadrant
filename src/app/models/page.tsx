import { getStorageStatus, listAiModels } from "@/lib/store";
import { ModelsClient } from "@/components/models/ModelsClient";

export const dynamic = "force-dynamic";

export default async function ModelsPage() {
  const [models, status] = await Promise.all([listAiModels(), getStorageStatus()]);
  return <ModelsClient initialModels={models} aiProxyConfigured={status.aiProxyConfigured} />;
}
