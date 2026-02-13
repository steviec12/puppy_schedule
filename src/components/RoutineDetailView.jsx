import { useState } from 'react';
import { BLOCK_COLORS, C } from '../constants';
import { S } from '../styles';
import { fmtTime, toMin, uid } from '../utils';
import { BlockTypeIcon } from './icons';
import EditBlockModal from './EditBlockModal';
import EditRuleModal from './EditRuleModal';
import EditCommandModal from './EditCommandModal';
import ConfirmDialog from './ConfirmDialog';
import downloadRoutineCard from './downloadRoutineCard';

export default function RoutineDetailView({ routine, puppyName, onBack, onRegenerate, onSaveRoutine, onEditingChange }) {
  const [sec, setSec] = useState("schedule");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [showRegenConfirm, setShowRegenConfirm] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [editModal, setEditModal] = useState(null);

  const current = editing ? draft : routine;
  const sections = [
    { id: "schedule", label: "Schedule" },
    { id: "rules", label: "House Rules" },
    { id: "commands", label: "Commands" },
    { id: "tips", label: "Tips" },
  ];

  const startEdit = () => { setDraft(JSON.parse(JSON.stringify(routine))); setEditing(true); onEditingChange?.(true); };
  const cancelEdit = () => { setDraft(null); setEditing(false); setEditModal(null); onEditingChange?.(false); };
  const confirmSave = () => { onSaveRoutine(draft); setEditing(false); setDraft(null); setShowSaveConfirm(false); onEditingChange?.(false); };

  const resetToOriginal = () => {
    try {
      const orig = localStorage.getItem("original-routine");
      if (orig) setDraft(JSON.parse(orig));
    } catch (e) { console.error("Reset error:", e); }
    setShowResetConfirm(false);
  };

  const saveBlock = (block) => {
    setDraft((d) => {
      const exists = d.timeBlocks.find((b) => b.id === block.id);
      let blocks = exists
        ? d.timeBlocks.map((b) => (b.id === block.id ? block : b))
        : [...d.timeBlocks, block];
      blocks.sort((a, b) => toMin(a.startTime) - toMin(b.startTime));
      return { ...d, timeBlocks: blocks };
    });
    setEditModal(null);
  };
  const deleteBlock = (id) => { setDraft((d) => ({ ...d, timeBlocks: d.timeBlocks.filter((b) => b.id !== id) })); setEditModal(null); };

  const saveRule = (rule) => {
    setDraft((d) => {
      const exists = d.houseRules.find((r) => r.id === rule.id);
      return { ...d, houseRules: exists ? d.houseRules.map((r) => (r.id === rule.id ? rule : r)) : [...d.houseRules, rule] };
    });
    setEditModal(null);
  };
  const deleteRule = (id) => { setDraft((d) => ({ ...d, houseRules: d.houseRules.filter((r) => r.id !== id) })); setEditModal(null); };

  const saveCommand = (cmd) => {
    setDraft((d) => {
      const exists = d.commands.find((c) => c.id === cmd.id);
      return { ...d, commands: exists ? d.commands.map((c) => (c.id === cmd.id ? cmd : c)) : [...d.commands, cmd] };
    });
    setEditModal(null);
  };
  const deleteCommand = (id) => { setDraft((d) => ({ ...d, commands: d.commands.filter((c) => c.id !== id) })); setEditModal(null); };

  return (
    <div style={S.formWrapper}>
      {/* Header */}
      <div style={S.formHeader}>
        {editing ? (<>
          <button onClick={cancelEdit} style={{ ...S.backBtn, color: C.danger }}>Cancel</button>
          <h2 style={{ margin: 0, color: C.primary, fontSize: 18 }}>Editing</h2>
          <button onClick={() => setShowSaveConfirm(true)} style={{ ...S.backBtn, color: C.success, fontWeight: 700 }}>Done</button>
        </>) : (<>
          <button onClick={onBack} style={S.backBtn}>← Back</button>
          <h2 style={{ margin: 0, color: C.accent, fontSize: 18 }}>{puppyName}'s Routine</h2>
          <button onClick={() => downloadRoutineCard(routine, puppyName)} style={{ ...S.backBtn, color: C.primary }}>Download</button>
        </>)}
      </div>

      {/* Section Tabs */}
      <div style={{ display: "flex", borderBottom: `1px solid ${C.mutedLight}`, backgroundColor: C.surface, padding: "0 12px" }}>
        {sections.map((s) => (
          <button key={s.id} onClick={() => setSec(s.id)} style={{
            flex: 1, padding: "10px 4px", background: "none", border: "none",
            borderBottom: sec === s.id ? `3px solid ${C.primary}` : "3px solid transparent",
            color: sec === s.id ? C.primary : C.muted, fontWeight: 600, fontSize: 13,
            cursor: "pointer", fontFamily: "inherit",
          }}>
            {s.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: "16px 20px", overflowY: "auto", flex: 1 }}>
        {/* Schedule */}
        {sec === "schedule" && (
          <div>
            {current.timeBlocks.map((b, i) => (
              <div key={b.id} onClick={() => editing && setEditModal({ type: "block", data: b })} style={{
                display: "flex", gap: 12, padding: "12px 0",
                borderBottom: i < current.timeBlocks.length - 1 ? `1px solid ${C.mutedLight}` : "none",
                cursor: editing ? "pointer" : "default",
              }}>
                <div style={{ minWidth: 70, textAlign: "right" }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: C.accent }}>{fmtTime(b.startTime)}</p>
                  <p style={{ margin: 0, fontSize: 11, color: C.muted }}>{fmtTime(b.endTime)}</p>
                </div>
                <div style={{ width: 4, borderRadius: 2, backgroundColor: BLOCK_COLORS[b.type] || C.muted, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <BlockTypeIcon type={b.type} s={30} />
                    <span style={{
                      fontSize: 10, fontWeight: 700, color: C.white, textTransform: "uppercase",
                      backgroundColor: BLOCK_COLORS[b.type] || C.muted, padding: "2px 8px", borderRadius: 10,
                    }}>{b.type}</span>
                    {editing && <span style={{ marginLeft: "auto", fontSize: 11, color: C.primary, fontWeight: 600 }}>tap to edit</span>}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 14, fontWeight: 600, color: C.accent }}>{b.label}</p>
                  {b.notes && <p style={{ margin: "2px 0 0", fontSize: 12, color: C.muted }}>{b.notes}</p>}
                </div>
              </div>
            ))}
            {editing && (<>
              <button onClick={() => setEditModal({ type: "block", data: {} })} style={{ ...S.editActionBtn, marginTop: 12 }}>+ Add Time Block</button>
              <button onClick={() => setShowResetConfirm(true)} style={{ ...S.editActionBtn, color: C.muted, borderColor: C.mutedLight, marginTop: 8 }}>↩ Reset to Original</button>
            </>)}
            {!editing && (
              <div style={{ textAlign: "center", padding: "16px 0 8px" }}>
                <button onClick={() => setShowRegenConfirm(true)} style={{
                  background: "none", border: `1.5px solid ${C.primary}`, color: C.primary,
                  borderRadius: 20, padding: "8px 20px", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit", marginBottom: 8,
                }}>🔄 Re-generate Routine</button>
                <br />
                <button onClick={startEdit} style={{
                  background: "none", border: `1.5px solid ${C.accent}`, color: C.accent,
                  borderRadius: 20, padding: "8px 20px", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit",
                }}>✏️ Edit Routine</button>
              </div>
            )}
          </div>
        )}

        {/* House Rules */}
        {sec === "rules" && (
          <div>
            <p style={{ fontSize: 14, color: C.muted, margin: "0 0 16px" }}>
              Guidelines to keep {puppyName} safe and learning consistently.
            </p>
            {current.houseRules.map((r) => (
              <div key={r.id} onClick={() => editing && setEditModal({ type: "rule", data: r })} style={{
                display: "flex", gap: 10, padding: "12px 16px", marginBottom: 8,
                backgroundColor: C.surface, borderRadius: 12, border: `1px solid ${C.mutedLight}`,
                alignItems: "flex-start", cursor: editing ? "pointer" : "default",
              }}>
                <span style={{ fontSize: 18, flexShrink: 0 }}>🏠</span>
                <p style={{ margin: 0, fontSize: 14, color: C.accent, lineHeight: 1.4, flex: 1 }}>{r.text}</p>
                {editing && <span style={{ fontSize: 11, color: C.primary, fontWeight: 600, flexShrink: 0 }}>edit</span>}
              </div>
            ))}
            {editing && <button onClick={() => setEditModal({ type: "rule", data: {} })} style={{ ...S.editActionBtn, marginTop: 4 }}>+ Add Rule</button>}
          </div>
        )}

        {/* Commands */}
        {sec === "commands" && (
          <div>
            <p style={{ fontSize: 14, color: C.muted, margin: "0 0 16px" }}>
              Priority commands to teach {puppyName} at this age.
            </p>
            {current.commands.map((c) => (
              <div key={c.id} onClick={() => editing && setEditModal({ type: "command", data: c })} style={{
                padding: "12px 16px", marginBottom: 8, backgroundColor: C.surface,
                borderRadius: 12, border: `1px solid ${C.mutedLight}`, cursor: editing ? "pointer" : "default",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 16 }}>🎓</span>
                  <span style={{ fontWeight: 700, color: C.accent, fontSize: 15, flex: 1 }}>{c.text}</span>
                  {editing && <span style={{ fontSize: 11, color: C.primary, fontWeight: 600 }}>edit</span>}
                </div>
                {c.notes && <p style={{ margin: "4px 0 0 28px", fontSize: 12, color: C.muted }}>{c.notes}</p>}
              </div>
            ))}
            {editing && <button onClick={() => setEditModal({ type: "command", data: {} })} style={{ ...S.editActionBtn, marginTop: 4 }}>+ Add Command</button>}
          </div>
        )}

        {/* Tips */}
        {sec === "tips" && (
          <div>
            <p style={{ fontSize: 14, color: C.muted, margin: "0 0 16px" }}>
              Tips for when {puppyName} is home alone.
            </p>
            {current.unavailableWindowTips.length === 0 ? (
              <div style={{ textAlign: "center", padding: 24, color: C.muted }}>
                <span style={{ fontSize: 32 }}>🏠</span>
                <p style={{ margin: "8px 0 0", fontSize: 14 }}>Someone's home all day — no alone-time tips needed!</p>
              </div>
            ) : (
              current.unavailableWindowTips.map((t) => (
                <div key={t.id} style={{
                  padding: "14px 16px", marginBottom: 10,
                  backgroundColor: "#FEF3E2", borderRadius: 12, border: "1px solid #F0D9B5",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 16 }}>⏰</span>
                    <span style={{ fontWeight: 700, color: C.accent, fontSize: 13 }}>{t.window}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: C.accent, lineHeight: 1.4 }}>{t.text}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {editModal?.type === "block" && <EditBlockModal block={editModal.data} onSave={saveBlock} onDelete={deleteBlock} onClose={() => setEditModal(null)} />}
      {editModal?.type === "rule" && <EditRuleModal rule={editModal.data} onSave={saveRule} onDelete={deleteRule} onClose={() => setEditModal(null)} />}
      {editModal?.type === "command" && <EditCommandModal command={editModal.data} onSave={saveCommand} onDelete={deleteCommand} onClose={() => setEditModal(null)} />}
      {showSaveConfirm && <ConfirmDialog title="Save Changes?" message="Your customizations will be saved to your current routine." confirmLabel="Save" onConfirm={confirmSave} onCancel={() => setShowSaveConfirm(false)} />}
      {showResetConfirm && <ConfirmDialog title="Reset to Original?" message="This will undo all your customizations and restore the AI-generated routine." confirmLabel="Reset" onConfirm={resetToOriginal} onCancel={() => setShowResetConfirm(false)} />}
      {showRegenConfirm && <ConfirmDialog title="Re-generate Routine?" message="This will replace your current routine and any customizations." confirmLabel="Re-generate" onConfirm={() => { setShowRegenConfirm(false); onRegenerate(); }} onCancel={() => setShowRegenConfirm(false)} />}
    </div>
  );
}

