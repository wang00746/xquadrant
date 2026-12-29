import { listAiModels, listComments, listScienceItems } from "@/lib/store";
import { CommunityClient } from "@/components/community/CommunityClient";

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  const [models, science, comments] = await Promise.all([
    listAiModels(),
    listScienceItems(),
    listComments("all"),
  ]);
  return <CommunityClient initialModels={models} initialScience={science} initialComments={comments} />;
}
