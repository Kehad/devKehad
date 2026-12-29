"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Gift, RotateCcw, Trophy, X } from "lucide-react";
import { normalizePhone, spots, type Quest, type QuestResult } from "@/lib/quest";
import QuestGift from "./QuestGift";

async function requestQuest(data?: object): Promise<QuestResult> {
  const response = await fetch("/api/giveaway", {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
    ...(data && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }),
  });
  if (!response.ok) throw new Error("Giveaway unavailable");
  return response.json();
}

type Stage = "entry" | "projects" | "memory" | "timeline" | "result";

export default function Giveaway() {
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [count, setCount] = useState<number | null>(null);
  const [winner, setWinner] = useState<QuestResult["winner"]>();
  const [stage, setStage] = useState<Stage>("entry");
  const [phone, setPhone] = useState("");
  const [quest, setQuest] = useState<Quest>();
  const [projects, setProjects] = useState<number[]>([]);
  const [sequence, setSequence] = useState<number[]>([]);
  const [order, setOrder] = useState<number[]>([]);
  const [playhead, setPlayhead] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const full = count === spots;
  const clue = quest?.clues[projects.length];
  const playing = playhead >= 0;
  const readyToRepeat = playhead === -2;

  // Only refresh the standings while the giveaway is in view.
  useEffect(() => {
    let stopped = false;
    let visible = false;
    const refresh = async () => {
      if (!visible || document.hidden || dialog.current?.open) return;
      try {
        const result = await requestQuest();
        if (stopped || dialog.current?.open) return;
        setCount(result.count);
        setWinner(result.winner);
      } catch { /* Starting a game retries the request with visible feedback. */ }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) void refresh();
    });
    observer.observe(section.current!);
    const timer = window.setInterval(refresh, 20000);
    return () => {
      stopped = true;
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!quest || playhead < 0 || stage !== "memory") return;
    const timer = window.setTimeout(() => {
      setPlayhead(playhead + 1 < quest.pattern.length ? playhead + 1 : -2);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [playhead, quest, stage]);

  const show = () => {
    setStage(winner || full ? "result" : "entry");
    setError("");
    dialog.current?.showModal();
  };

  async function submit(action: "start" | "finish") {
    if (busy) return;
    const number = normalizePhone(phone);
    if (!number) {
      setError("Use a Nigerian mobile number or include your country code with +.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await requestQuest(action === "start" ? { action } : {
        action, phone: number, answers: [...projects, ...sequence, ...order],
      });
      setCount(result.count);
      setWinner(result.winner);
      if (result.quest) {
        setQuest(result.quest);
        setProjects([]);
        setSequence([]);
        setPlayhead(-1);
        setOrder([]);
        setStage("projects");
      } else {
        setMessage(result.message || "");
        setPhone("");
        setStage("result");
      }
    } catch {
      setError("Could not reach the giveaway. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="giveaway" id="giveaway" ref={section} aria-labelledby="questHeading">
      <div className="quest-banner">
        <QuestGift />
        <div className="quest-intro">
          <span className="quest-tag"><Gift size={17} /> Giveaway</span>
          <h2 id="questHeading">Portfolio Quest</h2>
          <p>Match my projects, remember the keys, and put my work history in order. The first five people to ace all three games win.</p>
          <div className="quest-spots" aria-live="polite">
            <span aria-hidden="true">{Array.from({ length: spots }, (_, i) =>
              <i key={i} className={i < (count ?? 0) ? "taken" : ""}>
                {i < (count ?? 0) ? <Check size={16} /> : i + 1}
              </i>
            )}</span>
            {count === null ? "5 winning spots" : full ? "All spots taken" : (spots - count) + " of 5 spots left"}
          </div>
          <button className="quest-action" onClick={show} disabled={full && !winner} aria-haspopup="dialog">
            {winner ? "View my win" : full ? "Giveaway closed" : "Play now"} <ArrowRight size={20} />
          </button>
        </div>
      </div>

      <dialog className="quest-dialog" ref={dialog} aria-labelledby="questTitle" data-lenis-prevent=""
        onCancel={e => { if (busy) e.preventDefault(); }}
        onClose={() => { setPhone(""); setQuest(undefined); setPlayhead(-1); }}>
        <div className="quest-top">
          <span className="quest-tag"><Trophy size={17} /> Portfolio Quest</span>
          <button aria-label="Close giveaway" disabled={busy} onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
        <div className="quest-content" aria-live="polite">
          {stage === "entry" && (
            <form onSubmit={e => { e.preventDefault(); void submit("start"); }}>
              <h3 id="questTitle">Ready to play?</h3>
              <p>Finish all three games correctly to win. One place per number. Finish within 30 minutes. Closing the game ends your attempt.</p>
              <label htmlFor="questPhone">WhatsApp number</label>
              <input id="questPhone" type="tel" autoComplete="tel" inputMode="tel" required maxLength={28}
                value={phone} placeholder="0801 234 5678" onChange={e => setPhone(e.target.value)} />
              <small>Only winners&apos; numbers are saved. If you win, your number will be shared with Kehad via WhatsApp.</small>
              <button className="quest-action" disabled={busy}>{busy ? "Starting..." : "Start quest"} <ArrowRight size={18} /></button>
            </form>
          )}
          {stage === "projects" && clue && quest && (
            <>
              <small>Game 1 of 3 &middot; Project match &middot; {projects.length + 1} / {quest.clues.length}</small>
              <h3 id="questTitle">{clue.prompt}</h3>
              <div className="quest-choices">
                {clue.choices.map((name, i) => (
                  <button key={name} onClick={() => {
                    setProjects([...projects, i]);
                    if (projects.length + 1 === quest.clues.length) setStage("memory");
                  }}>{name}</button>
                ))}
              </div>
            </>
          )}
          {stage === "memory" && quest && (
            <>
              <small>Game 2 of 3 &middot; Key memory</small>
              <h3 id="questTitle">Repeat the pattern</h3>
              <p>Watch four keys light up, then tap them in the same order.</p>
              <div className="quest-choices quest-keys">
                {quest.keys.map((name, i) => (
                  <button key={name} disabled={!readyToRepeat || sequence.length === 4}
                    className={quest.pattern[playhead] === i ? "lit" : ""}
                    onClick={() => setSequence([...sequence, i])}>{name}</button>
                ))}
              </div>
              <div className="quest-answer">
                {playing ? (playhead + 1) + " / 4  " + quest.keys[quest.pattern[playhead]] :
                  sequence.map(i => quest.keys[i]).join(" \u2192 ") || (readyToRepeat ? "Your turn" : "Press Play pattern to begin")}
              </div>
              <button className="quest-action" disabled={playing}
                onClick={() => {
                  if (sequence.length === 4) setStage("timeline");
                  else { setSequence([]); setPlayhead(0); }
                }}>{playing ? "Watch..." : sequence.length === 4 ? "Next game" : readyToRepeat ? "Replay pattern" : "Play pattern"}</button>
              {sequence.length === 4 && <button className="quest-reset" onClick={() => { setSequence([]); setPlayhead(0); }}><RotateCcw size={16} /> Replay</button>}
            </>
          )}
          {stage === "timeline" && quest && (
            <>
              <small>Game 3 of 3 &middot; Career timeline</small>
              <h3 id="questTitle">Which came first?</h3>
              <p>Tap the companies from my earliest role to my most recent.</p>
              <div className="quest-choices quest-jobs">
                {quest.companies.map((company, i) => (
                  <button key={company} disabled={busy || order.includes(i)} onClick={() => setOrder([...order, i])}>
                    {company}<span>{order.includes(i) ? order.indexOf(i) + 1 : ""}</span>
                  </button>
                ))}
              </div>
              <button className="quest-action" disabled={busy || order.length !== 3}
                onClick={() => void submit("finish")}>{busy ? "Checking..." : "Finish quest"}</button>
              <button className="quest-reset" disabled={busy} onClick={() => setOrder([])}><RotateCcw size={16} /> Reset order</button>
            </>
          )}
          {stage === "result" && (winner ? (
            <>
              <h3 id="questTitle">You won spot #{winner.rank}!</h3>
              <p>Your place is saved. Kehad can contact you on WhatsApp. Keep this winning code for your records.</p>
              <strong className="quest-answer">{winner.reference}</strong>
              <button className="quest-action" onClick={() => dialog.current?.close()}>Done</button>
            </>
          ) : (
            <>
              <h3 id="questTitle">{full ? "All five spots are taken" : "Try another round"}</h3>
              <p>{full ? "This giveaway has ended. Thanks for playing!" : message}</p>
              {!full && <button className="quest-action" onClick={() => setStage("entry")}>Try again</button>}
            </>
          ))}
          {error && <p className="quest-error" role="alert">{error}</p>}
        </div>
      </dialog>
    </section>
  );
}
