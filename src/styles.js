/* ══════════════════════════════════════════════
   SHARED STYLES
   ══════════════════════════════════════════════ */

import { C } from './constants';

export const S = {
  shell: {
    maxWidth: 480, margin: "0 auto", height: "100vh", display: "flex",
    flexDirection: "column", backgroundColor: C.bg,
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    borderLeft: `1px solid ${C.mutedLight}`, borderRight: `1px solid ${C.mutedLight}`,
  },
  content: { flex: 1, overflowY: "auto" },
  homeContent: { padding: "20px 20px 10px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  updateBtn: {
    background: C.white, border: `1.5px solid ${C.primary}`, color: C.primary,
    borderRadius: 20, padding: "6px 16px", fontSize: 13, fontWeight: 600,
    cursor: "pointer", whiteSpace: "nowrap", fontFamily: "inherit",
  },
  photoArea: { display: "flex", justifyContent: "center", marginBottom: 20 },
  photoPlaceholder: {
    width: 120, height: 120, borderRadius: "50%", backgroundColor: C.surface,
    border: `2px dashed ${C.muted}`, display: "flex", alignItems: "center", justifyContent: "center",
  },
  mainCard: {
    backgroundColor: C.surface, borderRadius: 20, padding: 24,
    boxShadow: "0 2px 12px rgba(124,94,72,0.08)", border: `1px solid ${C.mutedLight}`,
  },
  generateBtn: {
    background: C.primary, color: C.white, border: "none", borderRadius: 25,
    padding: "12px 32px", fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
  },
  bottomNav: {
    display: "flex", justifyContent: "space-around", backgroundColor: C.white,
    borderTop: `1px solid ${C.mutedLight}`, padding: "4px 0 8px", flexShrink: 0,
  },
  navBtn: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 0,
    background: "none", border: "none", cursor: "pointer", padding: "6px 16px", fontFamily: "inherit",
  },
  formWrapper: { display: "flex", flexDirection: "column", height: "100%" },
  formHeader: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 20px", borderBottom: `1px solid ${C.mutedLight}`,
    backgroundColor: C.surface, position: "sticky", top: 0, zIndex: 10,
  },
  backBtn: {
    background: "none", border: "none", color: C.primary, fontSize: 14,
    fontWeight: 600, cursor: "pointer", padding: 0, fontFamily: "inherit",
  },
  formBody: {
    padding: "20px 32px 32px", maxWidth: 400, margin: "0 auto",
    width: "100%", boxSizing: "border-box",
  },
  label: { display: "block", fontSize: 13, fontWeight: 600, color: C.accent, marginBottom: 6 },
  input: {
    width: "100%", padding: "10px 12px", borderRadius: 10,
    border: `1.5px solid ${C.mutedLight}`, fontSize: 14, backgroundColor: C.white,
    color: C.accent, marginBottom: 16, outline: "none", fontFamily: "inherit", boxSizing: "border-box",
  },
  select: {
    width: "100%", padding: "10px 12px", borderRadius: 10,
    border: `1.5px solid ${C.mutedLight}`, fontSize: 14, backgroundColor: C.white,
    color: C.accent, marginBottom: 16, outline: "none", fontFamily: "inherit", boxSizing: "border-box",
  },
  selectSmall: {
    padding: "8px 10px", borderRadius: 8, border: `1.5px solid ${C.mutedLight}`,
    fontSize: 13, backgroundColor: C.white, color: C.accent, fontFamily: "inherit",
  },
  addBtn: {
    background: "none", border: "none", color: C.primary, fontSize: 13,
    fontWeight: 600, cursor: "pointer", padding: "4px 0", fontFamily: "inherit",
  },
  removeBtn: {
    background: "none", border: "none", color: C.danger, fontSize: 14,
    cursor: "pointer", padding: "4px 8px", fontWeight: 600,
  },
  saveBtn: {
    width: "100%", padding: "14px", borderRadius: 25, border: "none",
    backgroundColor: C.primary, color: C.white, fontSize: 15, fontWeight: 600,
    cursor: "pointer", marginTop: 16, fontFamily: "inherit",
  },
  photoUpload: {
    width: 100, height: 100, borderRadius: "50%", border: `2px dashed ${C.muted}`,
    display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
    overflow: "hidden", backgroundColor: C.surface, margin: "0 auto",
  },
  breedDropdown: {
    position: "absolute", top: "100%", left: 0, right: 0, backgroundColor: C.white,
    border: `1.5px solid ${C.mutedLight}`, borderRadius: 10, maxHeight: 180,
    overflowY: "auto", zIndex: 20, boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  breedOption: {
    padding: "10px 12px", fontSize: 14, color: C.accent, cursor: "pointer",
    borderBottom: `1px solid ${C.mutedLight}`,
  },
  overlay: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center",
    justifyContent: "center", zIndex: 100, padding: 20,
  },
  dialog: {
    backgroundColor: C.white, borderRadius: 20, padding: "24px 28px",
    maxWidth: 340, width: "100%", boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
  },
  dialogBtn: {
    flex: 1, padding: "10px 16px", borderRadius: 20, border: "none",
    fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
  },
  editActionBtn: {
    width: "100%", padding: "10px", borderRadius: 16,
    border: `1.5px solid ${C.primary}`, background: "none", color: C.primary,
    fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", textAlign: "center",
  },
  categoryCard: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
    padding: "20px 12px", backgroundColor: C.surface,
    border: `1.5px solid ${C.mutedLight}`, borderRadius: 16, cursor: "pointer",
    fontFamily: "inherit", textAlign: "center", transition: "border-color 0.15s",
  },
};

