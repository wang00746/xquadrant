import { NextResponse } from "next/server";
import { getStorageStatus, listAiModels, listChronicleEvents, listComments, listScienceItems } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const [status, models, science, chronicle, comments] = await Promise.all([
    getStorageStatus(),
    listAiModels(),
    listScienceItems(),
    listChronicleEvents(),
    listComments("all"),
  ]);

  return NextResponse.json({
    ok: true,
    ...status,
    counts: {
      models: models.length,
      science: science.length,
      chronicle: chronicle.length,
      comments: comments.length,
    },
    timestamp: new Date().toISOString(),
  });
}
