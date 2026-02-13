/* ══════════════════════════════════════════════
   API — Prompt Builder, Parser & API Callers
   ══════════════════════════════════════════════ */

import { TS_CATEGORIES } from './constants';
import { fmtTime, ageInWeeks, getAgeRules, calcUnavailableWindows } from './utils';

/* ── AI Prompt Builder ── */
function buildMessages(profile, rules, gaps) {
  const schema = `{"timeBlocks":[{"id":"string","startTime":"HH:MM","endTime":"HH:MM","type":"potty|nap|play|training|meal|freeTime","label":"string","notes":"string"}],"houseRules":[{"id":"string","text":"string"}],"commands":[{"id":"string","text":"string","notes":"string"}],"unavailableWindowTips":[{"id":"string","window":"display string","text":"string"}]}`;
  const hasGaps = gaps.weekday.length > 0 || gaps.weekend.length > 0;

  const primingMsg = `You are a certified professional dog trainer and veterinary behaviorist creating personalized puppy routines.\n\nRESPONSE FORMAT:\n- Respond with ONLY valid JSON. No markdown fences, no preamble, no explanation outside the JSON object.\n- Use this exact schema: ${schema}\n- All times in 24-hour HH:MM format. IDs must be sequential strings: "1", "2", "3", etc.\n- Generate 5–7 house rules appropriate for this puppy's age and living situation.\n- Generate 4–6 priority commands with teaching notes.\n- freeTime blocks should include suggestions for training reinforcement activities in the notes field.\n- Every potty, meal, nap, and play event must be its own timeBlock.\n- Keep notes fields concise — max 1 sentence each.${hasGaps ? "\n- Generate 1 practical tip per unavailable window in unavailableWindowTips." : "\n- Set unavailableWindowTips to an empty array []."}`;

  const wdA = profile.weekdayAvail.filter((r) => r.start < r.end).map((r) => `${fmtTime(r.start)} – ${fmtTime(r.end)}`).join(", ");
  const weA = profile.weekendAvail.filter((r) => r.start < r.end).map((r) => `${fmtTime(r.start)} – ${fmtTime(r.end)}`).join(", ");
  const wdG = gaps.weekday.length ? gaps.weekday.map((g) => g.label).join(", ") : "None — someone is home all day";
  const weG = gaps.weekend.length ? gaps.weekend.map((g) => g.label).join(", ") : "None — someone is home all day";

  const profileMsg = `Create a daily routine for this puppy:\n\nPUPPY PROFILE:\n- Name: ${profile.name}\n- Age: ${profile.age} ${profile.ageUnit} (${rules.ageGroup})\n- Breed: ${profile.breed}\n- Living situation: ${profile.livingSituation}\n\nOWNER SCHEDULE:\n- Wake time: ${fmtTime(profile.wakeTime)}\n- Bed time: ${fmtTime(profile.bedTime)}\n- Weekday availability: ${wdA || "Not specified"}\n- Weekend availability: ${weA || "Not specified"}\n- Weekday alone windows: ${wdG}\n- Weekend alone windows: ${weG}\n\nAGE-APPROPRIATE RULES:\n- Potty breaks: ${rules.pottyLabel}, plus after every meal, nap, and play session\n- Total sleep: ${rules.sleepTotal} hours/day, naps ${rules.napLen}, awake ${rules.awakeLen} between\n- Meals: ${rules.mealsPerDay}/day\n- Training: ${rules.trainingMin}–${rules.trainingMax} min each, ${rules.trainingSessions}/day\n- Exercise: ${rules.exerciseMin} min per outing\n\nSCHEDULE REQUIREMENTS:\n- Start at wake time, end at bed time. This is the WEEKDAY schedule — add weekend adjustment notes where availability differs.\n- Potty after waking, every meal, every nap, and play sessions. Last potty before bed.\n- During alone windows: crate naps or quiet time only — never training or active play.`;

  return [
    { role: "user", content: primingMsg },
    { role: "assistant", content: "Understood. Send the puppy profile and I will respond with only valid JSON matching the schema." },
    { role: "user", content: profileMsg },
  ];
}

/* ── AI Response Parsing ── */
export function parseRoutineJSON(raw) {
  const t = raw.trim();
  try { return JSON.parse(t); } catch (_e) { /* fall through */ }
  const m = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (m) { try { return JSON.parse(m[1].trim()); } catch (_e) { /* fall through */ } }
  const first = t.indexOf("{");
  const last = t.lastIndexOf("}");
  if (first !== -1 && last > first) {
    try { return JSON.parse(t.slice(first, last + 1)); } catch (_e) { /* fall through */ }
  }
  console.error("parseRoutineJSON failed. Raw response:", t.slice(0, 500));
  throw new Error("Failed to parse routine JSON");
}

function validateRoutine(d) {
  if (!d || !Array.isArray(d.timeBlocks) || !d.timeBlocks.length) throw new Error("Missing timeBlocks");
  if (!Array.isArray(d.houseRules)) throw new Error("Missing houseRules");
  if (!Array.isArray(d.commands)) throw new Error("Missing commands");
  if (!Array.isArray(d.unavailableWindowTips)) d.unavailableWindowTips = [];
  for (const b of d.timeBlocks) {
    if (!b.id || !b.startTime || !b.endTime || !b.type || !b.label) throw new Error("Invalid timeBlock");
  }
  return d;
}

/* ── Generate Routine API ── */
export async function callGenerateAPI(profile) {
  const rules = getAgeRules(ageInWeeks(profile));
  const gaps = calcUnavailableWindows(profile);
  const messages = buildMessages(profile, rules, gaps);

  const callAPI = async () => {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 8192, messages }),
    });
    if (res.status === 429) { const e = new Error("Rate limited"); e.is429 = true; throw e; }
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const data = await res.json();
    const text = data.content?.map((c) => (c.type === "text" ? c.text : "")).join("") || "";
    if (!text) throw new Error("Empty response");
    return text;
  };

  let lastErr;
  for (let i = 0; i < 2; i++) {
    try {
      return validateRoutine(parseRoutineJSON(await callAPI()));
    } catch (e) {
      lastErr = e;
      if (e.is429) throw e;
      if (i === 0) await new Promise((r) => setTimeout(r, 1000));
    }
  }
  throw lastErr;
}

/* ── Condensed Routine Summary (for troubleshoot context) ── */
function condensedRoutineSummary(routine) {
  if (!routine) return "No routine generated yet.";
  const ct = {};
  routine.timeBlocks.forEach((b) => { ct[b.type] = (ct[b.type] || 0) + 1; });
  const meals = routine.timeBlocks.filter((b) => b.type === "meal").map((b) => fmtTime(b.startTime)).join(", ");
  const rules = routine.houseRules.map((r) => r.text).join("; ");
  const cmds = routine.commands.map((c) => c.text).join(", ");
  return `Daily schedule: ${ct.potty || 0} potty breaks, ${ct.meal || 0} meals (at ${meals}), ${ct.nap || 0} naps, ${ct.training || 0} training sessions, ${ct.play || 0} play sessions. House rules: ${rules}. Commands being taught: ${cmds}.`;
}

/* ── Troubleshoot API ── */
export async function callTroubleshootAPI(profile, routine, category, description, prevResponse, followUp, imageData) {
  const summary = condensedRoutineSummary(routine);
  const catLabel = TS_CATEGORIES.find((c) => c.id === category)?.label || category;

  const sysMsg = `You are a certified professional dog trainer specializing in puppy ${catLabel.toLowerCase()} issues.\n\nPUPPY CONTEXT:\n- Name: ${profile.name}, ${profile.age} ${profile.ageUnit} old ${profile.breed}\n- Living situation: ${profile.livingSituation}\n- ${summary}\n\nRESPONSE FORMAT:\n- Respond with ONLY valid JSON: {"tryThis":["string"],"watchOutFor":["string"]}\n- tryThis: 3-5 specific actionable steps tailored to this puppy's age, breed, and situation\n- watchOutFor: 2-3 warnings, red flags, or things to monitor closely\n- No markdown, no preamble, no text outside the JSON`;

  const messages = [
    { role: "user", content: sysMsg },
    { role: "assistant", content: "Understood. Describe the issue and I will respond with only valid JSON." },
  ];

  if (prevResponse && followUp) {
    const origContent = imageData
      ? [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageData } }, { type: "text", text: description }]
      : description;
    messages.push({ role: "user", content: origContent });
    messages.push({ role: "assistant", content: JSON.stringify(prevResponse) });
    messages.push({ role: "user", content: `Update your advice based on this additional information: ${followUp}\n\nRespond with the complete updated JSON (tryThis + watchOutFor), incorporating this new context.` });
  } else {
    messages.push({
      role: "user",
      content: imageData
        ? [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageData } }, { type: "text", text: description }]
        : description,
    });
  }

  let lastErr;
  for (let i = 0; i < 2; i++) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 2048, messages }),
      });
      if (res.status === 429) { const e = new Error("Rate limited"); e.is429 = true; throw e; }
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();
      const text = data.content?.map((c) => (c.type === "text" ? c.text : "")).join("") || "";
      const parsed = parseRoutineJSON(text);
      if (!Array.isArray(parsed.tryThis) || !Array.isArray(parsed.watchOutFor)) throw new Error("Invalid shape");
      return parsed;
    } catch (e) {
      lastErr = e;
      if (e.is429) throw e;
      if (i === 0) await new Promise((r) => setTimeout(r, 1000));
    }
  }
  throw lastErr;
}

