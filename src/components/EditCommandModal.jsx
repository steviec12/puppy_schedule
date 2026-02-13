import { useState } from 'react';
import { C } from '../constants';
import { S } from '../styles';
import { uid } from '../utils';

export default function EditCommandModal({ command, onSave, onDelete, onClose }) {
  const isNew = !command.id;
  const [text, setText] = useState(command.text || "");
  const [notes, setNotes] = useState(command.notes || "");

  return (
    <div style={S.overlay}>
      <div style={{ ...S.dialog, maxWidth: 360 }}>
        <h3 style={{ margin: "0 0 16px", color: C.accent, fontSize: 17 }}>
          {isNew ? "Add Command" : "Edit Command"}
        </h3>
        <label style={S.label}>Command</label>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Sit" style={S.input} />
        <label style={S.label}>Teaching Notes</label>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional teaching tip..." style={S.input} />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ ...S.dialogBtn, backgroundColor: C.mutedLight, color: C.accent }}>Cancel</button>
          <button
            onClick={() => { if (!text.trim()) return; onSave({ ...command, text, notes, id: command.id || uid() }); }}
            style={{ ...S.dialogBtn, backgroundColor: C.primary, color: C.white, opacity: text.trim() ? 1 : 0.5 }}
          >
            Save
          </button>
        </div>
        {!isNew && (
          <button onClick={() => onDelete(command.id)} style={{
            width: "100%", marginTop: 12, padding: "10px", borderRadius: 20,
            border: `1.5px solid ${C.danger}`, background: "none", color: C.danger,
            fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
          }}>
            Delete Command
          </button>
        )}
      </div>
    </div>
  );
}

