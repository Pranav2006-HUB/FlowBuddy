import { NextResponse } from "next/server";
import { z } from "zod";

const workflowSchema = z.object({
  name: z.string().min(1), trigger: z.string(), schedule: z.string(),
  condition: z.string(), action: z.string(), source: z.string(),
  message: z.string(), tone: z.string(), recipients: z.number().int().nonnegative(),
  status: z.enum(["Active", "Paused", "Completed"]).default("Paused")
});

// In this starter, data is held in the browser for the demo.
// Connect Supabase here for durable multi-user persistence.
export async function POST(req: Request) {
  const parsed = workflowSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid workflow data." }, { status: 400 });
  return NextResponse.json({ saved: true, mode: "demo", workflow: { ...parsed.data, id: crypto.randomUUID() }, note: "Persist this record to Supabase before production use." }, { status: 201 });
}
