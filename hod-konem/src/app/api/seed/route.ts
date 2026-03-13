import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    message: "Seed endpoint. Use POST to seed data.",
    instructions: "This endpoint is for initial setup only.",
  });
}

export async function POST() {
  // Seeding happens client-side via seedHomepageIfNeeded()
  // which is called automatically on homepage load
  return NextResponse.json({
    success: true,
    message: "Seed triggered. Visit the homepage to auto-seed Firebase data.",
  });
}
