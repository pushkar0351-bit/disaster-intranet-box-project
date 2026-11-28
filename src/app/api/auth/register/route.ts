import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  createUser,
  findUserByEmail,
} from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: "citizen" | "responder";
      sector?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim() || "";
    const password = body.password || "";
    const role = body.role === "responder" ? "responder" : "citizen";
    const sector = body.sector?.trim() || "Sector 1 (North Ridge)";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (!email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid node email or ID (e.g. name@resqbox.local)." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    if (findUserByEmail(email)) {
      return NextResponse.json(
        { error: "An account with this email is already registered on this node." },
        { status: 409 }
      );
    }

    const user = createUser({ name, email, password, role, sector });
    const token = createSessionToken(user.id);
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set("resqbox_session", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to register user on local node." },
      { status: 500 }
    );
  }
}
