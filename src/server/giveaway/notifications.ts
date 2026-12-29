import type { DatabaseSync } from "node:sqlite";

type Sender = { token: string; sender: string; template: string; language: string; version: string };
const recipient = "2347089336246";

export function senderConfig(): Sender | null {
  const { WHATSAPP_ACCESS_TOKEN: token, WHATSAPP_PHONE_NUMBER_ID: sender,
    WHATSAPP_WINNER_TEMPLATE: template, WHATSAPP_TEMPLATE_LANGUAGE: language = "en_US",
    WHATSAPP_GRAPH_VERSION: version = "v25.0" } = process.env;
  if (!token || !sender || !template || !/^\d+$/.test(sender) || !/^v\d+\.\d+$/.test(version)) return null;
  return { token, sender, template, language, version };
}

// Lease one entry per worker. A crashed process releases the entry after one minute.
// Keep network I/O outside the SQLite transaction that awards the winning spot.
export async function deliverPending(db: DatabaseSync, config: Sender, send = fetch) {
  const lease = db.prepare(`UPDATE notifications SET due = ?, tries = tries + 1
    WHERE rank = (SELECT rank FROM notifications WHERE accepted IS NULL AND due <= ?
    ORDER BY rank LIMIT 1) RETURNING rank, tries`);
  const find = db.prepare("SELECT phone, reference FROM winners WHERE rank = ?");
  for (;;) {
    const now = Date.now();
    const item = lease.get(now + 60_000, now);
    if (!item) break;
    const row = find.get(item.rank);
    if (!row) continue;
    try {
      const res = await send("https://graph.facebook.com/" + config.version + "/" + config.sender + "/messages", {
        method: "POST",
        headers: { Authorization: "Bearer " + config.token, "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp", to: recipient, type: "template",
          template: {
            name: config.template, language: { code: config.language },
            components: [{ type: "body", parameters: [item.rank, row.phone, row.reference]
              .map(value => ({ type: "text", text: String(value) })) }],
          },
        }),
        signal: AbortSignal.timeout(7000),
        redirect: "error",
      });
      const id = res.ok && (await res.json()).messages?.[0]?.id;
      if (!id) throw new Error("Message not accepted");
      db.prepare("UPDATE notifications SET accepted = ? WHERE rank = ?").run(id, item.rank);
    } catch {
      const delay = Math.min(3600, 30 * 2 ** Math.min(7, Number(item.tries) - 1));
      db.prepare("UPDATE notifications SET due = ? WHERE rank = ?").run(Date.now() + delay * 1000, item.rank);
      console.warn("WhatsApp notification pending for giveaway place", item.rank);
    }
  }
  return db.prepare("SELECT min(due) AS next FROM notifications WHERE accepted IS NULL").get()?.next;
}
