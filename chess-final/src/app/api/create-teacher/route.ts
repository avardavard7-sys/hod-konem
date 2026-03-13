import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  return NextResponse.json({ error: "Firebase Admin SDK not configured. Please create teacher accounts manually in Firebase Console." }, { status: 501 });
}
