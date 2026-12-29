import { getStorageStatus, listAiModels } from "@/lib/store";
import { ModelsClient } from "@/components/models/ModelsClient";

export const dynamic = "force-dynamic";

export default async function ModelsPage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const [models, status, sp] = await Promise.all([listAiModels(), getStorageStatus(), searchParams]);
  return (
    <ModelsClient
      initialModels={models}
      aiProxyConfigured={status.aiProxyConfigured}
      initialModelA={sp.a}
      initialModelB={sp.b}
    />
  );
}
