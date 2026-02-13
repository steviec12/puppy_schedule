import { C } from '../constants';
import { toMin } from '../utils';
import { BlockTypeIcon } from './icons';

export default function SmartTipCard({ routine }) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const cur = routine.timeBlocks.find((b) => nowMin >= toMin(b.startTime) && nowMin < toMin(b.endTime));
  const isAv = !!cur;

  const tips = {
    potty: { title: "Potty Pro Tip", tip: "Praise immediately when they go in the right spot — timing is everything.", type: "potty" },
    play: { title: "Play Session Tip", tip: "End play while they still want more — builds anticipation for next time.", type: "play" },
    training: { title: "Training Tip", tip: "Keep sessions under 5 minutes. End on a success, even if you simplify.", type: "training" },
    meal: { title: "Mealtime Tip", tip: "Use part of this meal as training treats later. Hand-feeding builds bond.", type: "meal" },
    nap: { title: "Nap Time Tip", tip: "Resist waking them — puppies need 18-20 hrs of sleep daily.", type: "nap" },
    freeTime: { title: "Free Time Tip", tip: "Scatter kibbles on the floor for a mini sniff game — mental stimulation!", type: "freeTime" },
  };
  const awayTip = { title: "While You're Away", tip: "Freeze a Kong with peanut butter the night before — keeps them busy 20-30 min.", type: null };
  const tip = isAv && cur ? (tips[cur.type] || tips.freeTime) : awayTip;

  return (
    <div style={{
      backgroundColor: isAv ? "#F0F7EA" : "#FEF3E2",
      border: `1px solid ${isAv ? "#D4E4C8" : "#F0D9B5"}`,
      borderRadius: 16, padding: "14px 16px", marginTop: 8,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        {tip.type ? <BlockTypeIcon type={tip.type} s={28} /> : <span style={{ fontSize: 18 }}>🏠</span>}
        <span style={{ fontSize: 13, fontWeight: 700, color: C.accent }}>{tip.title}</span>
        <span style={{
          marginLeft: "auto", fontSize: 10, fontWeight: 600, textTransform: "uppercase",
          color: isAv ? C.success : C.primary,
          backgroundColor: isAv ? "#E2F0D6" : "#FDE8DA",
          padding: "3px 8px", borderRadius: 8,
        }}>
          {isAv ? "Home" : "Away"}
        </span>
      </div>
      <p style={{ margin: 0, fontSize: 13, color: C.accent, lineHeight: 1.45 }}>{tip.tip}</p>
    </div>
  );
}

