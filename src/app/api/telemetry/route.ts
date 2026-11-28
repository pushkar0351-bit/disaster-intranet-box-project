import { NextRequest, NextResponse } from "next/server";
import {
  adjustSimulatedClients,
  getActivities,
  getAlert,
  getNodeTelemetry,
  setAlert,
  toggleEcoMode,
} from "@/lib/store";
import { AlertBroadcast } from "@/lib/types";

export async function GET() {
  return NextResponse.json({
    telemetry: getNodeTelemetry(),
    alert: getAlert(),
    activities: getActivities(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: "toggleEco" | "setAlert" | "simulateClients";
      ecoMode?: boolean;
      delta?: number;
      alert?: AlertBroadcast;
    };

    if (body.action === "toggleEco") {
      toggleEcoMode(body.ecoMode);
    } else if (body.action === "simulateClients") {
      adjustSimulatedClients(Number(body.delta) || 0);
    } else if (body.action === "setAlert" && body.alert) {
      setAlert({
        ...body.alert,
        issuedAt: new Date().toISOString(),
      });
    } else {
      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    }

    return NextResponse.json({
      telemetry: getNodeTelemetry(),
      alert: getAlert(),
      activities: getActivities(),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update node telemetry." },
      { status: 500 }
    );
  }
}
