/* ══════════════════════════════════════════════
   SVG ICON COMPONENTS
   ══════════════════════════════════════════════ */

import { C, BLOCK_COLORS, BLOCK_ICONS, TS_COLORS } from '../constants';

/* ── App Icons ── */

export const DogHouseIcon = ({ size = 80 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <path d="M50 10L10 45H20V85H80V45H90L50 10Z" fill={C.muted} stroke={C.accent} strokeWidth="3" />
    <rect x="38" y="55" width="24" height="30" rx="12" fill={C.accent} />
    <circle cx="50" cy="35" r="5" fill={C.accent} />
    <path d="M35 45L50 25L65 45" fill="none" stroke={C.accent} strokeWidth="2" />
  </svg>
);

export const PawIcon = ({ s = 22, color = C.accent }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
    <ellipse cx="12" cy="17" rx="5" ry="4" />
    <circle cx="6" cy="10" r="2.5" />
    <circle cx="10" cy="7" r="2.5" />
    <circle cx="14" cy="7" r="2.5" />
    <circle cx="18" cy="10" r="2.5" />
  </svg>
);

export const HelpIcon = ({ s = 22, color = C.accent }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M9 9a3 3 0 115.12 2.15c-.72.58-1.62 1.1-2.12 1.85v1" />
    <circle cx="12" cy="18" r="0.5" fill={color} />
  </svg>
);

export const HistoryIcon = ({ s = 22, color = C.accent }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M3 12a9 9 0 1018 0 9 9 0 00-18 0z" />
    <path d="M12 7v5l3 3" />
    <circle cx="7" cy="5" r="1.5" fill={color} stroke="none" />
    <circle cx="4" cy="9" r="1" fill={color} stroke="none" />
  </svg>
);

/* ── Block Type Icons (rounded-square + SVG) ── */

export function BlockTypeIcon({ type, s = 40 }) {
  const color = BLOCK_COLORS[type] || C.muted;
  const r = s * 0.22;
  const is = s * 0.55;
  const svgMap = {
    potty: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <path d="M16 4c-1.5 0-3 1-3 3v4c-3 0-7 2-7 7 0 4 3 7 7 7h6c4 0 7-3 7-7 0-5-4-7-7-7V7c0-2-1.5-3-3-3z" opacity="0.9" />
        <circle cx="10" cy="6" r="2.5" /><circle cx="22" cy="6" r="2.5" />
        <path d="M10 6c0 0-2 2-2 4" stroke={color} strokeWidth="1.5" fill="none" opacity="0.5" />
      </svg>
    ),
    nap: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <path d="M6 22c0-6 4-10 10-10s10 4 10 10" strokeWidth="2.5" stroke={color} fill="none" />
        <path d="M4 22h24" strokeWidth="2.5" stroke={color} fill="none" strokeLinecap="round" />
        <path d="M18 6l2-3M22 8l3-2M24 13l3-1" strokeWidth="2" stroke={color} fill="none" strokeLinecap="round" />
      </svg>
    ),
    play: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <circle cx="16" cy="16" r="10" fill="none" stroke={color} strokeWidth="2.5" />
        <path d="M10 16c0-3.3 2.7-6 6-6" stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="16" cy="16" r="3" fill={color} />
      </svg>
    ),
    training: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <path d="M16 3l3 6h7l-5.5 4.5 2 7L16 16l-6.5 4.5 2-7L6 9h7l3-6z" />
      </svg>
    ),
    meal: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <ellipse cx="16" cy="22" rx="11" ry="5" fill="none" stroke={color} strokeWidth="2.5" />
        <path d="M5 22V18c0-6 5-11 11-11s11 5 11 11v4" fill="none" stroke={color} strokeWidth="2.5" />
      </svg>
    ),
    freeTime: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <ellipse cx="16" cy="21" rx="6" ry="5" />
        <circle cx="8" cy="12" r="3" /><circle cx="13" cy="8" r="3" />
        <circle cx="19" cy="8" r="3" /><circle cx="24" cy="12" r="3" />
      </svg>
    ),
  };
  return (
    <div style={{
      width: s, height: s, borderRadius: r,
      backgroundColor: color + "18", display: "flex",
      alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}>
      {svgMap[type] || <span style={{ fontSize: s * 0.5 }}>{BLOCK_ICONS[type] || "📋"}</span>}
    </div>
  );
}

/* ── Troubleshooting Category Icons ── */

export function TsCategoryIcon({ category, s = 48 }) {
  const color = TS_COLORS[category] || C.muted;
  const r = s * 0.22;
  const is = s * 0.6;
  const svgMap = {
    behavior: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <rect x="8" y="13" width="16" height="6" rx="3" />
        <circle cx="7" cy="12" r="3.5" /><circle cx="7" cy="20" r="3.5" />
        <circle cx="25" cy="12" r="3.5" /><circle cx="25" cy="20" r="3.5" />
      </svg>
    ),
    overexcitement: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <path d="M18 3L8 18h6l-2 11L22 14h-6l2-11z" />
      </svg>
    ),
    potty: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <path d="M16 4L4 14h3v13h18V14h3L16 4zM14 27v-8h4v8h-4z" />
      </svg>
    ),
    anxiety: (
      <svg width={is} height={is} viewBox="0 0 32 32" fill={color}>
        <path d="M16 28S4 20 4 12.5C4 8.36 7.36 5 11.5 5c2.54 0 4.54 1.5 4.5 1.5S18 5 20.5 5C24.64 5 28 8.36 28 12.5 28 20 16 28 16 28z" />
      </svg>
    ),
  };
  return (
    <div style={{
      width: s, height: s, borderRadius: r,
      backgroundColor: color + "18", display: "flex",
      alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}>
      {svgMap[category]}
    </div>
  );
}

