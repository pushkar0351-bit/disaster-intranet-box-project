import { NextRequest, NextResponse } from "next/server";
import {
  addSosRequest,
  getSosRequests,
  updateSosStatus,
} from "@/lib/store";
import { SosRequest } from "@/lib/types";

export async function GET() {
  return NextResponse.json({ sosRequests: getSosRequests() });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<SosRequest>;
    if (!body.citizenName?.trim() || !body.description?.trim()) {
      return NextResponse.json(
        { error: "Citizen name and incident description are required." },
        { status: 400 }
      );
    }

    const created = addSosRequest({
      citizenName: body.citizenName.trim(),
      sector: body.sector?.trim() || "Sector 1 (North Ridge)",
      category: body.category || "Rescue",
      severity: body.severity || "High",
      description: body.description.trim(),
      peopleCount: Math.max(1, Number(body.peopleCount) || 1),
    });
    return NextResponse.json({ sosRequest: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to log SOS ticket." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      id?: string;
      status?: SosRequest["status"];
    };
    if (!body.id || !body.status) {
      return NextResponse.json(
        { error: "Ticket id and status are required." },
        { status: 400 }
      );
    }
    const updated = updateSosStatus(body.id, body.status);
    if (!updated) {
      return NextResponse.json(
        { error: "SOS ticket not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ sosRequest: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update SOS ticket." },
      { status: 500 }
    );
  }
}
