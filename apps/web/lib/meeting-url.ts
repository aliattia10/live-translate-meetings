export type MeetingPlatform = "zoom" | "meet";

export function parseMeetingUrl(raw: string): { url: string; platform: MeetingPlatform } | null {
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;

  const host = parsed.hostname.replace(/^www\./, "");
  if (host === "meet.google.com" && /^\/[a-z]{3}-[a-z]{4}-[a-z]{3}\/?$/.test(parsed.pathname)) {
    return {
      url: `https://meet.google.com${parsed.pathname.replace(/\/$/, "")}`,
      platform: "meet",
    };
  }

  if ((host === "zoom.us" || host.endsWith(".zoom.us")) && /^\/j\/\d+/.test(parsed.pathname)) {
    return { url: parsed.toString(), platform: "zoom" };
  }

  return null;
}

export function publicWebhookBase() {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "";
  try {
    const url = new URL(base);
    if (url.protocol !== "https:") return null;
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return null;
    return url.origin;
  } catch {
    return null;
  }
}
