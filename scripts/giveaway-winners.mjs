import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const path = resolve(process.env.GIVEAWAY_DB || ".data/giveaway.sqlite");
if (!existsSync(path)) {
  console.log("No giveaway database at the configured path.");
} else {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const winners = db.prepare("SELECT rank, phone, reference, finished FROM winners ORDER BY rank").all();
    if (winners.length) console.table(winners);
    else console.log("No winners yet.");
  } finally {
    db.close();
  }
}
