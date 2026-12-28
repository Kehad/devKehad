import { randomBytes, randomInt } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { NextRequest, NextResponse } from "next/server";
import { normalizePhone, spots, type Quest, type QuestResult } from "@/lib/quest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cookie = "kehad_quest";
const destination = "2347089336246";
const projects = [
  ["TaxNaija", "Which project helps people calculate Nigerian taxes?"],
  ["Piccon", "Which tool checks designs and logos for similarities?"],
  ["ArtisanHub", "Which platform helps artisans find work and training?"],
  ["Adbo\u00f6ks", "Which site sells romance novels?"],
  ["Kadee", "Which project is an online fashion boutique?"],
  ["Static Exchnge", "Which site is built for trading digital assets?"],
  ["Tic Tac Toe", "Which project supports local two-player matches?"],
];
const timeline = ["CR8IVITI", "LOKATALENT", "QUIDROP"];

function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createQuest() {
  const selected = shuffle(projects).slice(0, 2);
  const clues = selected.map(([title, prompt]) => {
    const others = shuffle(projects.map(([name]) => name).filter(name => name !== title));
    return { prompt, choices: shuffle([title, ...others.slice(0, 3)]) };
  });
  const keys = shuffle(["React", "Git", "Vue.js", "Linux", "Docker", "HTML5", "CSS3", "GitHub"]).slice(0, 6);
  const pattern = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4);
  const companies = shuffle(timeline);
  if (companies.every((name, i) => name === timeline[i])) companies.reverse();
  const quest: Quest = { clues, keys, pattern, companies };
  const answer = [
    ...clues.map(({ choices }, i) => choices.indexOf(selected[i][0])),
    ...pattern,
    ...timeline.map(name => companies.indexOf(name)),
  ];
  return { quest, answer };
}

function openDatabase() {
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
  `);
  return db;
}

function state(db: DatabaseSync, token: string): QuestResult {
  const count = Number(db.prepare("SELECT count(*) AS n FROM winners").get()?.n);
  const row = db.prepare("SELECT rank, phone, reference FROM winners WHERE token = ?").get(token);
  if (!row) return { count };
  // Only the winning browser gets its own contact link. No public list of entrants.
  const message = `Kehad Portfolio Quest #${row.rank} | ${row.phone} | ${row.reference}`;
  return { count, winner: {
    rank: Number(row.rank),
    link: "https://wa.me/" + destination + "?text=" + encodeURIComponent(message),
  } };
}

function reply(data: QuestResult | { message: string }, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

function withDatabase(action: (db: DatabaseSync) => NextResponse) {
  let db;
  try {
    db = openDatabase();
    return action(db);
  } catch {
    return reply({ message: "The giveaway is temporarily unavailable. Please try again." }, 503);
  } finally {
    db?.close();
  }
}

export function GET(request: NextRequest) {
  return withDatabase(db => reply(state(db, request.cookies.get(cookie)?.value || "")));
}

export async function POST(request: NextRequest) {
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
      request.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ message: "Invalid request." }, 400);
  }
  const body = await request.json().catch(() => null);
  if (body?.action !== "start" && body?.action !== "finish") {
    return reply({ message: "Invalid request." }, 400);
  }

  const token = request.cookies.get(cookie)?.value || "";
  return withDatabase(db => {
    // Take the write lock before reading the count or consuming a solution.
    // Closing the connection rolls back if an exception interrupts the transaction.
    db.exec("BEGIN IMMEDIATE");
    const commit = (data: QuestResult) => {
      db.exec("COMMIT");
      return reply(data);
    };
    const current = state(db, token);
    if (current.winner || current.count >= spots) return commit(current);
    const now = Date.now();
    db.prepare("DELETE FROM attempts WHERE expires <= ?").run(now);
    if (body.action === "start") {
      const { quest, answer } = createQuest();
      const id = randomBytes(24).toString("hex");
      db.prepare("DELETE FROM attempts WHERE token = ?").run(token);
      db.prepare("INSERT INTO attempts VALUES (?, ?, ?)").run(id, JSON.stringify(answer), now + 30 * 60_000);
      const response = commit({ ...current, quest });
      response.cookies.set(cookie, id, {
        httpOnly: true, sameSite: "lax", path: "/api/giveaway", maxAge: 7 * 86400,
        secure: request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https",
      });
      return response;
    }

    const attempt = db.prepare("DELETE FROM attempts WHERE token = ? RETURNING solution").get(token);
    if (!attempt) return commit({ ...current, message: "This attempt has expired. Start a new quest." });
    if (!Array.isArray(body.answers) || JSON.stringify(body.answers) !== attempt.solution) {
      return commit({ ...current, message: "Some answers were off. Explore the portfolio and try again." });
    }
    const phone = normalizePhone(body.phone);
    if (!phone) return commit({ ...current, message: "Please try again with a valid WhatsApp number." });
    if (db.prepare("SELECT 1 FROM winners WHERE phone = ?").get(phone)) {
      return commit({ ...current, message: "This number already has a winning place." });
    }
    db.prepare("INSERT INTO winners(rank, phone, token, reference) VALUES (?, ?, ?, ?)")
      .run(current.count + 1, phone, token, randomBytes(6).toString("hex").toUpperCase());
    return commit(state(db, token));
  });
}
