import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const path = resolve(process.env.GIVEAWAY_DB || ".data/giveaway.sqlite");
if (!existsSync(path)) {
  console.log("No giveaway database at the configured path.");
} else {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const hasQueue = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='notifications'").get();
    const winners = db.prepare(hasQueue
      ? "SELECT rank, phone, reference, finished, CASE WHEN tries IS NULL THEN 'legacy' WHEN accepted IS NULL THEN 'pending' ELSE 'accepted' END AS whatsapp FROM winners LEFT JOIN notifications USING(rank) ORDER BY rank"
      : "SELECT rank, phone, reference, finished FROM winners ORDER BY rank").all();
    if (winners.length) console.table(winners);
    else console.log("No winners yet.");
  } finally {
    db.close();
  }
}
