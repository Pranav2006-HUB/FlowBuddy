import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({ status: "ok", app: "Flowbuddy", mode: "demo", integrations: { supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL), llm: Boolean(process.env.OPENAI_API_KEY), whatsapp: Boolean(process.env.WHATSAPP_ACCESS_TOKEN) } });
}
