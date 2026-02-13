import { useState } from 'react';
import { C } from '../constants';
import { S } from '../styles';
import { uid } from '../utils';

export default function EditRuleModal({ rule, onSave, onDelete, onClose }) {
  const isNew = !rule.id;
  const [text, setText] = useState(rule.text || "");

  return (
    <div style={S.overlay}>
      <div style={{ ...S.dialog, maxWidth: 360 }}>
        <h3 style={{ margin: "0 0 16px", color: C.accent, fontSize: 17 }}>
          {isNew ? "Add House Rule" : "Edit House Rule"}
        </h3>
        <label style={S.label}>Rule</label>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. No furniture until potty trained" style={S.input} />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ ...S.dialogBtn, backgroundColor: C.mutedLight, color: C.accent }}>Cancel</button>
          <button
            onClick={() => { if (!text.trim()) return; onSave({ ...rule, text, id: rule.id || uid() }); }}
            style={{ ...S.dialogBtn, backgroundColor: C.primary, color: C.white, opacity: text.trim() ? 1 : 0.5 }}
          >
            Save
          </button>
        </div>
        {!isNew && (
          <button onClick={() => onDelete(rule.id)} style={{
            width: "100%", marginTop: 12, padding: "10px", borderRadius: 20,
            border: `1.5px solid ${C.danger}`, background: "none", color: C.danger,
            fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
          }}>
            Delete Rule
          </button>
        )}
      </div>
    </div>
  );
}

