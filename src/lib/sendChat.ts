// Stuurt een vrije vraag (met korte gespreksgeschiedenis) naar api/chat.php.
export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatResult =
  { ok: true; answer: string; actions: string[] } | { ok: false };

export async function sendChat(messages: ChatTurn[]): Promise<ChatResult> {
  if (__PREVIEW__) return { ok: false };
  try {
    const res = await fetch("/api/chat.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ messages: messages.slice(-8) }),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      answer?: string;
      actions?: string[];
    } | null;
    if (res.ok && json?.ok && json.answer)
      return { ok: true, answer: json.answer, actions: json.actions ?? [] };
    return { ok: false };
  } catch {
    return { ok: false };
  }
}
