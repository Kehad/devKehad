export const spots = 5;

export interface Quest {
  clues: { prompt: string; choices: string[] }[];
  keys: string[];
  pattern: number[];
  companies: string[];
}

export interface QuestResult {
  count: number;
  quest?: Quest;
  winner?: { rank: number; reference: string };
  message?: string;
}

// Nigerian local numbers or full international numbers with country code.
export function normalizePhone(input: unknown) {
  if (typeof input !== "string" || input.length > 28) return null;
  const compact = input.replace(/[ ()-]/g, "");
  const value = /^0[789]\d{9}$/.test(compact)
    ? "+234" + compact.slice(1)
    : compact.replace(/^234(?=\d{10}$)/, "+234");
  if (value.startsWith("+234")) return /^\+234[789]\d{9}$/.test(value) ? value : null;
  return /^\+[1-9]\d{7,14}$/.test(value) ? value : null;
}
