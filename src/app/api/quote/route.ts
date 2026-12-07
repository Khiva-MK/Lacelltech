import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const allowed = ["name","phone","email","category","manufacturer","model","issue","details","preferred"];
  const clean: Record<string,string> = {};
  for (const key of allowed) {
    const value = body[key];
    clean[key] = typeof value === "string" ? value.trim().slice(0, 3000) : "";
  }
  if (!clean.name || !clean.phone || !clean.category || !clean.issue) return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
  if (clean.name.length > 100 || clean.phone.length > 30) return NextResponse.json({ error: "Invalid field length" }, { status: 400 });
  return NextResponse.json({ received: true });
}
