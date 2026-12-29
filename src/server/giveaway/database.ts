import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { spots } from "@/lib/quest";

export function openDatabase() {
  const path = resolve(process.env.GIVEAWAY_DB || ".data/giveaway.sqlite");
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS attempts (
      token TEXT PRIMARY KEY, solution TEXT NOT NULL, expires INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS attempts_expiry ON attempts(expires);
    CREATE TABLE IF NOT EXISTS winners (
      rank INTEGER PRIMARY KEY CHECK(rank BETWEEN 1 AND ${spots}),
      phone TEXT NOT NULL UNIQUE, token TEXT NOT NULL UNIQUE,
      reference TEXT NOT NULL UNIQUE, finished TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS notifications (
      rank INTEGER PRIMARY KEY REFERENCES winners(rank), tries INTEGER NOT NULL DEFAULT 0,
      due INTEGER NOT NULL DEFAULT 0, accepted TEXT
    );
  `);
  return db;
}

