import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";

const requestSchema = z.object({
  command: z.string().min(3).max(2000),
  language: z.enum(["Hindi", "English", "Hinglish"]).default("English"),
});

const workflowSchema = z.object({
  type: z.enum([
    "report",
    "stock_alert",
    "appointment_reminder",
    "reminder",
  ]),
  schedule: z.object({
    date: z.string(),
    time: z.string(),
    timezone: z.string(),
  }),
  action: z.enum([
    "generate_report",
    "notify_owner",
    "send_reminder",
  ]),
  recipient: z.string(),
  message: z.string(),
  language: z.enum(["Hindi", "English", "Hinglish"]),
  requires_confirmation: z.literal(true),
  source: z.literal("openai"),
});

const resultSchema = z.union([
  z.object({ clarification: z.string() }),
  z.object({ workflow: workflowSchema }),
]);

export async function POST(req: Request) {
  try {
    const parsed = requestSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a clear command." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is missing. Check your .env.local file." },
        { status: 503 }
      );
    }

    const client = new OpenAI({ apiKey });

    const { command, language } = parsed.data;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: `
You are FlowBuddy, an AI business assistant.

Understand the user's business command and create a workflow preview.

Return ONLY valid JSON.

If important information is missing, return:
{"clarification":"Ask one clear question."}

Otherwise return:
{
  "workflow": {
    "type": "reminder",
    "schedule": {
      "date": "needs_confirmation",
      "time": "needs_confirmation",
      "timezone": "Asia/Kolkata"
    },
    "action": "send_reminder",
    "recipient": "needs_confirmation",
    "message": "A suitable message",
    "language": "${language}",
    "requires_confirmation": true,
    "source": "openai"
  }
}

Rules:
- Use type report for sales reports and summaries.
- Use stock_alert for inventory alerts.
- Use appointment_reminder for appointments.
- Use reminder for other reminders.
- Use generate_report for reports.
- Use notify_owner for stock alerts.
- Use send_reminder for reminders and appointments.
- Never invent dates, times, recipients or amounts.
- Use needs_confirmation when information is missing.
- Always require human approval.
- Never claim that a message was sent.
- Respond in the requested language: ${language}.
          `,
        },
        {
          role: "user",
          content: command,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "The AI returned an empty response." },
        { status: 502 }
      );
    }

    const result = resultSchema.safeParse(JSON.parse(content));

    if (!result.success) {
      return NextResponse.json(
        { error: "The AI returned an invalid workflow. Please try again." },
        { status: 502 }
      );
    }

    if ("clarification" in result.data) {
      return NextResponse.json({
        clarification: result.data.clarification,
        mode: "live",
      });
    }

    return NextResponse.json({
      workflow: result.data.workflow,
      mode: "live",
      warning: "Preview only. Approval is required before any action.",
    });

  } catch (error) {
    console.error("FlowBuddy AI error:", error);

    return NextResponse.json(
      { error: "Unable to create an AI workflow preview. Check your API configuration and try again." },
      { status: 500 }
    );
  }
}