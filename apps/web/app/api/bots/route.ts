import { NextResponse } from "next/server";
import { brand } from "@live-translate/brand";
import { saveSession } from "@/lib/bot-store";
import { parseMeetingUrl, publicWebhookBase } from "@/lib/meeting-url";

export async function POST(request: Request) {
  const body = (await request.json()) as { meetingUrl?: string; botName?: string };
  const meeting = parseMeetingUrl(body.meetingUrl ?? "");
  if (!meeting) {
    return NextResponse.json(
      { error: "Paste a Google Meet link or a Zoom join link." },
      { status: 400 },
    );
  }

  const apiKey = process.env.MEETSTREAM_API_KEY;
  const webhookSecret = process.env.MEETSTREAM_WEBHOOK_SECRET;
  if (!apiKey || !webhookSecret) {
    return NextResponse.json(
      { error: "Add MEETSTREAM_API_KEY and MEETSTREAM_WEBHOOK_SECRET to send a bot." },
      { status: 503 },
    );
  }

  const webhookBase = publicWebhookBase();
  if (!webhookBase) {
    return NextResponse.json(
      {
        error:
          "Bot captions need a public HTTPS app URL. Set NEXT_PUBLIC_APP_URL to that address, or use a tunnel while testing locally.",
      },
      { status: 400 },
    );
  }

  const botName = body.botName?.trim() || `${brand.name} translator`;
  const response = await fetch("https://api.meetstream.ai/api/v1/bots/create_bot", {
    method: "POST",
    headers: {
      Authorization: `Token ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      meeting_link: meeting.url,
      bot_name: botName,
      live_transcription_required: {
        webhook_url: `${webhookBase}/api/bots/webhook?token=${encodeURIComponent(webhookSecret)}`,
      },
      recording_config: {
        transcript: {
          provider: {
            meetstream_streaming: { transcription_mode: "sentence" },
          },
        },
      },
    }),
  });

  const payload = (await response.json()) as { bot_id?: string; status?: string; message?: string };
  if (!response.ok || !payload.bot_id) {
    return NextResponse.json(
      { error: payload.message ?? "The meeting bot could not be created." },
      { status: 502 },
    );
  }

  const id = crypto.randomUUID();
  saveSession({
    id,
    botId: payload.bot_id,
    meetingUrl: meeting.url,
    platform: meeting.platform,
    botName,
    status: payload.status ?? "Joining",
    lines: [],
  });

  return NextResponse.json({ id, status: payload.status ?? "Joining" });
}
