/* ══════════════════════════════════════════════
   UTILITY FUNCTIONS
   ══════════════════════════════════════════════ */

import { TIMES } from './constants';

/* ── Time Utilities ── */
export const fmtTime = (v) => TIMES.find((t) => t.val === v)?.label || v;

export const toMin = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export const minToTime = (m) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export const uid = () => String(Date.now()) + String(Math.random()).slice(2, 6);

/* ── Profile Helpers ── */
export const emptyRow = () => ({
  id: Date.now() + Math.random(),
  start: "08:00",
  end: "09:00",
});

export const defaultProfile = () => ({
  name: "",
  age: "",
  ageUnit: "months",
  breed: "",
  wakeTime: "07:00",
  bedTime: "22:00",
  livingSituation: "",
  photo: null,
  weekdayAvail: [emptyRow()],
  weekendAvail: [emptyRow()],
});

export const isProfileComplete = (p) => {
  if (!p) return false;
  if (!p.name.trim() || !p.age || !p.breed || !p.wakeTime || !p.bedTime || !p.livingSituation)
    return false;
  if (p.wakeTime >= p.bedTime) return false;
  if (!p.weekdayAvail.length || !p.weekendAvail.length) return false;
  for (const r of p.weekdayAvail) {
    if (!r.start || !r.end || r.start >= r.end) return false;
  }
  for (const r of p.weekendAvail) {
    if (!r.start || !r.end || r.start >= r.end) return false;
  }
  return true;
};

export const ageInWeeks = (p) => {
  const n = parseInt(p.age, 10);
  if (isNaN(n) || n <= 0) return 8;
  return p.ageUnit === "months" ? n * 4 : n;
};

/* ── Routine-Relevant Snapshot ── */
export const ROUTINE_RELEVANT_KEYS = [
  "name", "age", "ageUnit", "breed", "livingSituation",
  "wakeTime", "bedTime", "weekdayAvail", "weekendAvail",
];

export function getRoutineRelevantSnapshot(profile) {
  if (!profile) return null;
  const snap = {};
  for (const k of ROUTINE_RELEVANT_KEYS) snap[k] = profile[k];
  return JSON.stringify(snap);
}

/* ── Age Rules ── */
export function getAgeRules(weeks) {
  if (weeks <= 12)
    return {
      pottyLabel: "every 1–1.5 hrs when awake", sleepTotal: "18–20",
      napLen: "1–2 hrs", awakeLen: "1–1.5 hrs", mealsPerDay: 4,
      trainingMin: 1, trainingMax: 3, trainingSessions: "4–6 micro-sessions",
      exerciseMin: 10, ageGroup: "8–12 weeks",
    };
  if (weeks <= 16)
    return {
      pottyLabel: "every 2 hrs when awake", sleepTotal: "16–18",
      napLen: "1.5–2 hrs", awakeLen: "1.5–2 hrs", mealsPerDay: 3,
      trainingMin: 3, trainingMax: 5, trainingSessions: "3–5 sessions",
      exerciseMin: 15, ageGroup: "13–16 weeks",
    };
  if (weeks <= 24)
    return {
      pottyLabel: "every 2–3 hrs when awake", sleepTotal: "14–16",
      napLen: "1.5–2 hrs", awakeLen: "2–3 hrs", mealsPerDay: 3,
      trainingMin: 5, trainingMax: 10, trainingSessions: "2–3 sessions",
      exerciseMin: 20, ageGroup: "17–24 weeks",
    };
  return {
    pottyLabel: "every 3–4 hrs when awake", sleepTotal: "12–14",
    napLen: "varies", awakeLen: "3–4 hrs", mealsPerDay: 2,
    trainingMin: 10, trainingMax: 15, trainingSessions: "2–3 sessions",
    exerciseMin: 30, ageGroup: "25–52 weeks",
  };
}

/* ── Availability / Gap Calculation ── */
function mergeRanges(ranges) {
  const valid = ranges
    .map((r) => [toMin(r.start), toMin(r.end)])
    .filter(([s, e]) => s < e)
    .sort((a, b) => a[0] - b[0]);
  if (!valid.length) return [];
  const merged = [valid[0]];
  for (let i = 1; i < valid.length; i++) {
    const last = merged[merged.length - 1];
    if (valid[i][0] <= last[1]) last[1] = Math.max(last[1], valid[i][1]);
    else merged.push(valid[i]);
  }
  return merged;
}

export function calcUnavailableWindows(profile) {
  const wakeM = toMin(profile.wakeTime);
  const bedM = toMin(profile.bedTime);
  const findGaps = (avail) => {
    const merged = mergeRanges(avail || []);
    const gaps = [];
    let cursor = wakeM;
    for (const [s, e] of merged) {
      const cs = Math.max(s, wakeM);
      const ce = Math.min(e, bedM);
      if (cs > cursor) gaps.push({ start: cursor, end: cs });
      cursor = Math.max(cursor, ce);
    }
    if (cursor < bedM) gaps.push({ start: cursor, end: bedM });
    return gaps.map((g) => ({
      label: `${fmtTime(minToTime(g.start))} – ${fmtTime(minToTime(g.end))}`,
      startTime: minToTime(g.start),
      endTime: minToTime(g.end),
    }));
  };
  return {
    weekday: findGaps(profile.weekdayAvail),
    weekend: findGaps(profile.weekendAvail),
  };
}

/* ── Next Up Block ── */
export function getNextUpBlock(blocks) {
  if (!blocks || !blocks.length) return null;
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const cur = blocks.find((b) => nowMin >= toMin(b.startTime) && nowMin < toMin(b.endTime));
  if (cur) return { block: cur, status: "now" };
  const up = blocks.filter((b) => toMin(b.startTime) > nowMin);
  if (up.length) return { block: up[0], status: "next" };
  return { block: blocks[0], status: "tomorrow" };
}

