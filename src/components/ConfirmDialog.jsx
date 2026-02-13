import { C } from '../constants';
import { S } from '../styles';

export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
  return (
    <div style={S.overlay}>
      <div style={S.dialog}>
        <h3 style={{ margin: "0 0 8px", color: C.accent, fontSize: 17 }}>{title}</h3>
        <p style={{ margin: "0 0 20px", color: C.muted, fontSize: 14, lineHeight: 1.4 }}>{message}</p>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onCancel} style={{ ...S.dialogBtn, backgroundColor: C.mutedLight, color: C.accent }}>Cancel</button>
          <button onClick={onConfirm} style={{ ...S.dialogBtn, backgroundColor: C.primary, color: C.white }}>{confirmLabel || "Confirm"}</button>
        </div>
      </div>
    </div>
  );
}

