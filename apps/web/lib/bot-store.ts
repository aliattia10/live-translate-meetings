export type BotLine = {
  id: string;
  speaker: string;
  original: string;
  at: string;
  translations: Record<string, string>;
};

export type BotSession = {
  id: string;
  botId: string;
  meetingUrl: string;
  platform: "zoom" | "meet";
  botName: string;
  status: string;
  lines: BotLine[];
};

const sessions = globalThis as typeof globalThis & {
  __liveTranslateBotSessions?: Map<string, BotSession>;
};

function store() {
  sessions.__liveTranslateBotSessions ??= new Map();
  return sessions.__liveTranslateBotSessions;
}

export function saveSession(session: BotSession) {
  store().set(session.id, session);
}

export function getSession(id: string) {
  return store().get(id) ?? null;
}

export function getSessionByBotId(botId: string) {
  for (const session of store().values()) {
    if (session.botId === botId) return session;
  }
  return null;
}
