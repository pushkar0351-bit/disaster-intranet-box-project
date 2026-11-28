import { NextRequest, NextResponse } from "next/server";
import {
  adjustMedicalSupply,
  getMedicalSupplies,
  getShelters,
  updateShelterOccupancy,
} from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    shelters: getShelters(),
    medicalSupplies: getMedicalSupplies(),
  });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      type?: "shelter" | "medical";
      id?: string;
      delta?: number;
    };
    if (!body.type || !body.id || typeof body.delta !== "number") {
      return NextResponse.json(
        { error: "Invalid operation payload." },
        { status: 400 }
      );
    }

    if (body.type === "shelter") {
      const updated = updateShelterOccupancy(body.id, body.delta);
      if (!updated) {
        return NextResponse.json({ error: "Shelter not found." }, { status: 404 });
      }
      return NextResponse.json({ shelter: updated });
    }

    const updated = adjustMedicalSupply(body.id, body.delta);
    if (!updated) {
      return NextResponse.json({ error: "Supply item not found." }, { status: 404 });
    }
    return NextResponse.json({ medicalSupply: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update operations record." },
      { status: 500 }
    );
  }
}
