import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ gladia: Boolean(process.env.GLADIA_API_KEY) });
}
