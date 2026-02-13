import { useState } from 'react';
import { BLOCK_TYPES, BLOCK_COLORS, TIMES, C } from '../constants';
import { S } from '../styles';
import { uid } from '../utils';
import { BlockTypeIcon } from './icons';

export default function EditBlockModal({ block, onSave, onDelete, onClose }) {
  const isNew = !block.id;
  const [form, setForm] = useState({
    type: block.type || "potty",
    startTime: block.startTime || "08:00",
    endTime: block.endTime || "08:30",
    label: block.label || "",
    notes: block.notes || "",
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div style={S.overlay}>
      <div style={{ ...S.dialog, maxWidth: 380 }}>
        <h3 style={{ margin: "0 0 16px", color: C.accent, fontSize: 17 }}>
          {isNew ? "Add Time Block" : "Edit Time Block"}
        </h3>

        <label style={S.label}>Type</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
          {BLOCK_TYPES.map((bt) => (
            <button key={bt} onClick={() => set("type", bt)} style={{
              padding: "6px 10px", borderRadius: 16,
              border: form.type === bt ? `2px solid ${BLOCK_COLORS[bt]}` : `1px solid ${C.mutedLight}`,
              backgroundColor: form.type === bt ? BLOCK_COLORS[bt] + "20" : C.white,
              color: C.accent, fontSize: 12, fontWeight: 600,
              cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4,
            }}>
              <BlockTypeIcon type={bt} s={20} />
              {bt}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <label style={S.label}>Start</label>
            <select value={form.startTime} onChange={(e) => set("startTime", e.target.value)} style={{ ...S.select, marginBottom: 0 }}>
              {TIMES.map((t) => <option key={t.val} value={t.val}>{t.label}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={S.label}>End</label>
            <select value={form.endTime} onChange={(e) => set("endTime", e.target.value)} style={{ ...S.select, marginBottom: 0 }}>
              {TIMES.map((t) => <option key={t.val} value={t.val}>{t.label}</option>)}
            </select>
          </div>
        </div>

        <label style={S.label}>Label</label>
        <input value={form.label} onChange={(e) => set("label", e.target.value)} placeholder="e.g. Morning potty break" style={S.input} />

        <label style={S.label}>Notes</label>
        <input value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Optional notes..." style={S.input} />

        <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
          <button onClick={onClose} style={{ ...S.dialogBtn, backgroundColor: C.mutedLight, color: C.accent }}>Cancel</button>
          <button
            onClick={() => { if (!form.label.trim()) return; onSave({ ...block, ...form, id: block.id || uid() }); }}
            style={{ ...S.dialogBtn, backgroundColor: C.primary, color: C.white, opacity: form.label.trim() ? 1 : 0.5 }}
          >
            Save
          </button>
        </div>

        {!isNew && (
          <button onClick={() => onDelete(block.id)} style={{
            width: "100%", marginTop: 12, padding: "10px", borderRadius: 20,
            border: `1.5px solid ${C.danger}`, background: "none", color: C.danger,
            fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
          }}>
            Delete Block
          </button>
        )}
      </div>
    </div>
  );
}

