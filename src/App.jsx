/* ══════════════════════════════════════════════
   APP ROOT
   ══════════════════════════════════════════════ */

import { useState, useEffect, useCallback } from 'react';
import { C } from './constants';
import { S } from './styles';
import { isProfileComplete, getRoutineRelevantSnapshot } from './utils';
import { callGenerateAPI } from './api';
import { PawIcon, HelpIcon, HistoryIcon } from './components/icons';
import ConfirmDialog from './components/ConfirmDialog';
import HomeView from './components/HomeView';
import ProfileForm from './components/ProfileForm';
import RoutineDetailView from './components/RoutineDetailView';
import BarkHelpView from './components/BarkHelpView';
import PawprintsView from './components/PawprintsView';

export default function App() {
  const [view, setView] = useState("home");
  const [activeTab, setActiveTab] = useState("plan");
  const [profile, setProfile] = useState(null);
  const [routine, setRoutine] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState(false);
  const [tsSession, setTsSession] = useState(null);
  const [profileSnapshot, setProfileSnapshot] = useState(null);
  const [routineSnapshot, setRoutineSnapshot] = useState(null);
  /* B1 fix: store snapshot string at dismiss time, not timestamp */
  const [bannerDismissedSnap, setBannerDismissedSnap] = useState(null);
  /* P1: track edit mode + pending tab switch */
  const [isEditing, setIsEditing] = useState(false);
  const [pendingTab, setPendingTab] = useState(null);

  /* ── Load from localStorage ── */
  useEffect(() => {
    try {
      const sp = localStorage.getItem("puppy-profile");
      if (sp) setProfile(JSON.parse(sp));
      const sr = localStorage.getItem("current-routine");
      if (sr) setRoutine(JSON.parse(sr));
      const snap = localStorage.getItem("profile-snapshot-at-gen");
      if (snap) setRoutineSnapshot(snap);
      const bd = localStorage.getItem("banner-dismissed-snap");
      if (bd) setBannerDismissedSnap(bd);
      if (sp) setProfileSnapshot(getRoutineRelevantSnapshot(JSON.parse(sp)));
    } catch (e) { console.error("Load error:", e); }
    setLoaded(true);
  }, []);

  /* ── Save profile ── */
  const saveProfile = (data) => {
    try {
      localStorage.setItem("puppy-profile", JSON.stringify(data));
      const newSnap = getRoutineRelevantSnapshot(data);
      setProfile(data);
      setProfileSnapshot(newSnap);
      setView("home");
    } catch (e) { console.error("Save error:", e); }
  };

  /* ── Save routine ── */
  const saveRoutine = (data) => {
    try {
      localStorage.setItem("current-routine", JSON.stringify(data));
      setRoutine(data);
    } catch (e) { console.error("Save error:", e); }
  };

  /* ── Generate routine (with double-click guard) ── */
  const doGenerate = useCallback(async (prof) => {
    if (generating) return;
    setGenerating(true);
    setGenError(false);
    setView("home");
    setActiveTab("plan");
    try {
      const result = await callGenerateAPI(prof);
      localStorage.setItem("original-routine", JSON.stringify(result));
      localStorage.setItem("current-routine", JSON.stringify(result));
      const snap = getRoutineRelevantSnapshot(prof);
      localStorage.setItem("profile-snapshot-at-gen", snap);
      setRoutine(result);
      setRoutineSnapshot(snap);
      /* B1: clear dismiss snapshot on regeneration */
      setBannerDismissedSnap(null);
      localStorage.removeItem("banner-dismissed-snap");
    } catch (err) {
      console.error("Generation failed:", err);
      setGenError(true);
    } finally {
      setGenerating(false);
    }
  }, [generating]);

  const handleGenerate = () => doGenerate(profile);
  const handleRegenerate = () => doGenerate(profile);

  /* ── Profile changed banner ── */
  const handleDismissBanner = () => {
    setBannerDismissedSnap(profileSnapshot);
    localStorage.setItem("banner-dismissed-snap", profileSnapshot);
  };

  const showProfileBanner = (() => {
    if (!routine || !profileSnapshot || !routineSnapshot) return false;
    if (profileSnapshot === routineSnapshot) return false;
    if (bannerDismissedSnap && profileSnapshot === bannerDismissedSnap) return false;
    return true;
  })();

  /* ── Troubleshooting history ── */
  const saveTsToHistory = (entry) => {
    try {
      const raw = localStorage.getItem("troubleshooting-history");
      const h = raw ? JSON.parse(raw) : [];
      h.unshift(entry);
      localStorage.setItem("troubleshooting-history", JSON.stringify(h));
    } catch (e) { console.error(e); }
  };

  /* ── Tab switching (with edit-mode guard) ── */
  const handleTabSwitch = (tabId) => {
    if (isEditing) {
      setPendingTab(tabId);
      return;
    }
    setActiveTab(tabId);
    if (tabId === "plan") { setGenError(false); setView("home"); }
  };

  const confirmTabSwitch = () => {
    setIsEditing(false);
    setActiveTab(pendingTab);
    if (pendingTab === "plan") { setGenError(false); setView("home"); }
    setPendingTab(null);
  };

  /* ── Loading state ── */
  if (!loaded) {
    return (
      <div style={{ ...S.shell, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <PawIcon s={40} color={C.primary} />
      </div>
    );
  }

  return (
    <div style={S.shell}>
      <div style={S.content}>
        {/* Plan Tab */}
        {activeTab === "plan" && (<>
          {view === "home" && (
            <HomeView
              profile={profile} onUpdate={() => setView("profile")}
              routine={routine} onViewRoutine={() => setView("routineDetail")}
              onGenerate={handleGenerate} generating={generating}
              genError={genError} onRetryGenerate={handleGenerate}
              onBackToProfile={() => { setGenError(false); setView("profile"); }}
              showProfileBanner={showProfileBanner}
              onRegenerate={handleRegenerate} onDismissBanner={handleDismissBanner}
            />
          )}
          {view === "profile" && (
            <ProfileForm
              profile={profile}
              onSave={saveProfile}
              onCancel={() => { setGenError(false); setView("home"); }}
              hasRoutine={!!routine}
              onRegenerate={handleRegenerate}
            />
          )}
          {view === "routineDetail" && (
            <RoutineDetailView
              routine={routine}
              puppyName={profile?.name || "Your Puppy"}
              onBack={() => setView("home")}
              onRegenerate={handleRegenerate}
              onSaveRoutine={saveRoutine}
              onEditingChange={setIsEditing}
            />
          )}
        </>)}

        {/* Help Tab */}
        {activeTab === "help" && (
          <BarkHelpView
            profile={profile} routine={routine}
            session={tsSession} onUpdateSession={setTsSession}
            onSaveToHistory={saveTsToHistory}
          />
        )}

        {/* History Tab */}
        {activeTab === "history" && <PawprintsView />}
      </div>

      {/* Bottom Navigation */}
      <div style={S.bottomNav}>
        {[
          { id: "plan", label: "Daily Paws", Icon: PawIcon },
          { id: "help", label: "Bark Help", Icon: HelpIcon },
          { id: "history", label: "Pawprints", Icon: HistoryIcon },
        ].map((tab) => (
          <button key={tab.id} onClick={() => handleTabSwitch(tab.id)} style={{
            ...S.navBtn,
            color: activeTab === tab.id ? C.primary : C.muted,
            borderTop: activeTab === tab.id ? `3px solid ${C.primary}` : "3px solid transparent",
          }}>
            <tab.Icon s={22} color={activeTab === tab.id ? C.primary : C.muted} />
            <span style={{ fontSize: 11, marginTop: 2 }}>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Edit-mode tab switch confirm */}
      {pendingTab && (
        <ConfirmDialog
          title="Discard Changes?"
          message="You have unsaved edits to your routine. Switching tabs will discard them."
          confirmLabel="Discard"
          onConfirm={confirmTabSwitch}
          onCancel={() => setPendingTab(null)}
        />
      )}
    </div>
  );
}

