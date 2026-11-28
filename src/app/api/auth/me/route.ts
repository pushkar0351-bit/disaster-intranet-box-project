import { NextRequest, NextResponse } from "next/server";
import {
  findUserById,
  sanitizeUser,
  verifySessionToken,
} from "@/lib/store";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("resqbox_session")?.value;
  const userId = verifySessionToken(token);
  if (!userId) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const user = findUserById(userId);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: sanitizeUser(user) });
}
