import { C } from '../constants';

export default function ProfileChangedBanner({ onRegenerate, onDismiss }) {
  return (
    <div style={{
      backgroundColor: "#FEF3E2", border: "1px solid #F0D9B5", borderRadius: 14,
      padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 12,
    }}>
      <span style={{ fontSize: 20, flexShrink: 0 }}>🔄</span>
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: C.accent }}>Profile updated</p>
        <p style={{ margin: "2px 0 0", fontSize: 12, color: C.muted }}>
          Your routine may not match your latest profile.
        </p>
      </div>
      <button onClick={onRegenerate} style={{
        background: C.primary, color: C.white, border: "none", borderRadius: 14,
        padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer",
        fontFamily: "inherit", whiteSpace: "nowrap",
      }}>
        Update
      </button>
      <button onClick={onDismiss} style={{
        background: "none", border: "none", color: C.muted, fontSize: 16,
        cursor: "pointer", padding: "0 4px", fontFamily: "inherit", lineHeight: 1,
      }}>
        ✕
      </button>
    </div>
  );
}

