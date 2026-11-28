import { NextRequest, NextResponse } from "next/server";
import { getResourcesWithViews, incrementResourceView } from "@/lib/store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const query = (searchParams.get("q") || "").trim().toLowerCase();

  let resources = getResourcesWithViews();
  if (category && category !== "all") {
    resources = resources.filter((r) => r.category === category);
  }
  if (query) {
    resources = resources.filter(
      (r) =>
        r.title.toLowerCase().includes(query) ||
        r.summary.toLowerCase().includes(query) ||
        r.subcategory.toLowerCase().includes(query) ||
        r.offlinePack.toLowerCase().includes(query)
    );
  }

  return NextResponse.json({ resources });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { id?: string };
    if (!body.id) {
      return NextResponse.json({ error: "Missing resource id" }, { status: 400 });
    }
    const views = incrementResourceView(body.id);
    return NextResponse.json({ id: body.id, views });
  } catch {
    return NextResponse.json({ error: "Failed to track view" }, { status: 500 });
  }
}
