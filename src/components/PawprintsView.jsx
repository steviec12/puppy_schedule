import { useState, useEffect } from 'react';
import { C, TS_CATEGORIES } from '../constants';
import { S } from '../styles';
import { TsCategoryIcon } from './icons';
import ConfirmDialog from './ConfirmDialog';

export default function PawprintsView() {
  const [entries, setEntries] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("troubleshooting-history");
      if (raw) setEntries(JSON.parse(raw));
    } catch (e) { console.error(e); }
    setLoaded(true);
  }, []);

  const saveEntries = (next) => {
    setEntries(next);
    try { localStorage.setItem("troubleshooting-history", JSON.stringify(next)); } catch (e) { console.error(e); }
  };
  const deleteEntry = (id) => saveEntries(entries.filter((e) => e.id !== id));
  const clearAll = () => { saveEntries([]); setShowClearConfirm(false); setEditing(false); };

  const fmtDate = (iso) => {
    try { return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
    catch (_e) { return "Unknown date"; }
  };

  if (!loaded) return null;

  /* Empty State */
  if (entries.length === 0) {
    return (
      <div style={S.homeContent}>
        <h1 style={{ margin: "0 0 4px", fontSize: 22, color: C.accent }}>Pawprints</h1>
        <p style={{ color: C.muted, fontSize: 14, margin: "0 0 20px" }}>Your troubleshooting history</p>
        <div style={{ textAlign: "center", padding: "60px 24px" }}>
          <span style={{ fontSize: 48 }}>🐾</span>
          <h2 style={{ color: C.accent, fontSize: 18, margin: "16px 0 8px" }}>Your training expert is here for you at all times</h2>
          <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.4 }}>Feel free to ask! Saved advice from Bark Help will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={S.homeContent}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <h1 style={{ margin: 0, fontSize: 22, color: C.accent }}>Pawprints</h1>
        {editing
          ? <button onClick={() => setEditing(false)} style={{ ...S.backBtn, color: C.success, fontWeight: 700 }}>Done</button>
          : <button onClick={() => setEditing(true)} style={{ ...S.backBtn, color: C.accent }}>Edit</button>
        }
      </div>
      <p style={{ color: C.muted, fontSize: 14, margin: "0 0 16px" }}>
        {entries.length} saved {entries.length === 1 ? "session" : "sessions"}
      </p>

      {entries.map((entry) => {
        const catInfo = TS_CATEGORIES.find((c) => c.id === entry.category);
        const isExpanded = expandedId === entry.id;
        const preview = entry.description.length > 80 ? entry.description.slice(0, 80) + "..." : entry.description;

        return (
          <div key={entry.id} style={{ marginBottom: 12 }}>
            <div
              onClick={() => !editing && setExpandedId(isExpanded ? null : entry.id)}
              style={{
                backgroundColor: C.surface, borderRadius: 16,
                border: `1px solid ${C.mutedLight}`, padding: "14px 16px",
                cursor: editing ? "default" : "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <TsCategoryIcon category={entry.category} s={32} />
                <div style={{ flex: 1 }}>
                  <span style={{ fontWeight: 700, color: C.accent, fontSize: 14 }}>{catInfo?.label || "Help"}</span>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: C.muted }}>{fmtDate(entry.date)}</p>
                </div>
                {editing ? (
                  <button onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(entry.id); }} style={{
                    background: "none", border: `1.5px solid ${C.danger}`, color: C.danger,
                    borderRadius: 16, padding: "4px 12px", fontSize: 12, fontWeight: 600,
                    cursor: "pointer", fontFamily: "inherit",
                  }}>Delete</button>
                ) : (
                  <span style={{ fontSize: 12, color: C.muted }}>{isExpanded ? "▲" : "▼"}</span>
                )}
              </div>
              <p style={{ margin: 0, fontSize: 13, color: C.accent, lineHeight: 1.4 }}>{preview}</p>
            </div>

            {isExpanded && entry.response && (
              <div style={{ padding: "0 8px", marginTop: 8 }}>
                <div style={{ backgroundColor: "#F0F7EA", border: "1px solid #D4E4C8", borderRadius: 16, padding: "14px 16px", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <span style={{ fontSize: 14 }}>✅</span>
                    <span style={{ fontWeight: 700, color: C.success, fontSize: 14 }}>Try This</span>
                  </div>
                  {entry.response.tryThis.map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                      <span style={{
                        backgroundColor: C.success, color: C.white, fontSize: 10, fontWeight: 700,
                        width: 20, height: 20, borderRadius: "50%", display: "flex",
                        alignItems: "center", justifyContent: "center", flexShrink: 0,
                      }}>{i + 1}</span>
                      <p style={{ margin: 0, fontSize: 13, color: C.accent, lineHeight: 1.4 }}>{item}</p>
                    </div>
                  ))}
                </div>
                <div style={{ backgroundColor: "#FEF3E2", border: "1px solid #F0D9B5", borderRadius: 16, padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <span style={{ fontSize: 14 }}>⚠️</span>
                    <span style={{ fontWeight: 700, color: "#C8850A", fontSize: 14 }}>Watch Out For</span>
                  </div>
                  {entry.response.watchOutFor.map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                      <span style={{ color: "#C8850A", fontSize: 13, fontWeight: 700 }}>•</span>
                      <p style={{ margin: 0, fontSize: 13, color: C.accent, lineHeight: 1.4 }}>{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {editing && entries.length > 0 && (
        <button onClick={() => setShowClearConfirm(true)} style={{ ...S.editActionBtn, color: C.danger, borderColor: C.danger, marginTop: 8 }}>
          Clear All History
        </button>
      )}

      {showClearConfirm && (
        <ConfirmDialog
          title="Clear All History?"
          message="This will permanently delete all your saved troubleshooting sessions. This cannot be undone."
          confirmLabel="Clear All"
          onConfirm={clearAll}
          onCancel={() => setShowClearConfirm(false)}
        />
      )}
      {deleteConfirmId && (
        <ConfirmDialog
          title="Delete Entry?"
          message="This will permanently remove this troubleshooting session from your history."
          confirmLabel="Delete"
          onConfirm={() => { deleteEntry(deleteConfirmId); setDeleteConfirmId(null); }}
          onCancel={() => setDeleteConfirmId(null)}
        />
      )}
    </div>
  );
}

