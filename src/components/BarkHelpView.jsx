import { useState, useRef } from 'react';
import { C, TS_CATEGORIES, TS_PLACEHOLDERS, MAX_FOLLOWUPS, MAX_CHARS } from '../constants';
import { S } from '../styles';
import { uid } from '../utils';
import { TsCategoryIcon } from './icons';
import { callTroubleshootAPI } from '../api';

export default function BarkHelpView({ profile, routine, session, onUpdateSession, onSaveToHistory }) {
  const [stage, setStage] = useState(session?.stage || "categories");
  const [category, setCategory] = useState(session?.category || null);
  const [description, setDescription] = useState(session?.description || "");
  const [imageData, setImageData] = useState(session?.imageData || null);
  const [response, setResponse] = useState(session?.response || null);
  const [followUp, setFollowUp] = useState("");
  const [followUpsUsed, setFollowUpsUsed] = useState(session?.followUpsUsed || 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  const syncSession = (overrides) => {
    onUpdateSession({ stage, category, description, imageData, response, followUpsUsed, ...overrides });
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const canvas = document.createElement("canvas");
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        const max = 800;
        if (w > max || h > max) {
          if (w > h) { h = (h / w) * max; w = max; }
          else { w = (w / h) * max; h = max; }
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        setImageData(canvas.toDataURL("image/jpeg", 0.7).split(",")[1]);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!description.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await callTroubleshootAPI(profile, routine, category, description, null, null, imageData);
      setResponse(result);
      setStage("response");
      syncSession({ stage: "response", category, description, imageData, response: result, followUpsUsed: 0 });
    } catch (_e) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUp = async () => {
    if (!followUp.trim() || followUpsUsed >= MAX_FOLLOWUPS) return;
    setLoading(true);
    setError(null);
    try {
      const result = await callTroubleshootAPI(profile, routine, category, description, response, followUp, imageData);
      const newCount = followUpsUsed + 1;
      setResponse(result);
      setFollowUpsUsed(newCount);
      setFollowUp("");
      syncSession({ response: result, followUpsUsed: newCount });
    } catch (_e) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    if (response) {
      onSaveToHistory({ id: uid(), date: new Date().toISOString(), category, description, response });
    }
    setStage("categories");
    setCategory(null);
    setDescription("");
    setImageData(null);
    setResponse(null);
    setFollowUp("");
    setFollowUpsUsed(0);
    onUpdateSession(null);
  };

  const hasBasicProfile = profile && profile.name?.trim() && profile.age && profile.breed;

  /* No profile yet */
  if (!hasBasicProfile) {
    return (
      <div style={S.homeContent}>
        <div style={{ textAlign: "center", padding: "60px 24px" }}>
          <span style={{ fontSize: 48 }}>🐾</span>
          <h2 style={{ color: C.accent, fontSize: 18, margin: "16px 0 8px" }}>Set Up Your Profile First</h2>
          <p style={{ color: C.muted, fontSize: 14 }}>Complete your puppy's profile to get personalized troubleshooting advice.</p>
        </div>
      </div>
    );
  }

  /* Category Selection */
  if (stage === "categories") {
    return (
      <div style={S.homeContent}>
        <h1 style={{ margin: "0 0 4px", fontSize: 22, color: C.accent }}>Bark Help</h1>
        <p style={{ color: C.muted, fontSize: 14, margin: "0 0 20px" }}>What does {profile.name} need help with?</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {TS_CATEGORIES.map((cat) => (
            <button key={cat.id} onClick={() => { setCategory(cat.id); setStage("describe"); syncSession({ stage: "describe", category: cat.id }); }} style={S.categoryCard}>
              <TsCategoryIcon category={cat.id} s={40} />
              <span style={{ fontWeight: 700, color: C.accent, fontSize: 15 }}>{cat.label}</span>
              <span style={{ fontSize: 11, color: C.muted, lineHeight: 1.3 }}>{cat.desc}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  /* Describe Issue */
  if (stage === "describe") {
    const catInfo = TS_CATEGORIES.find((c) => c.id === category);
    return (
      <div style={S.homeContent}>
        <button onClick={() => { setStage("categories"); setDescription(""); setImageData(null); syncSession({ stage: "categories", category: null, description: "", imageData: null }); }} style={{ ...S.backBtn, marginBottom: 16 }}>
          ← Back
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <TsCategoryIcon category={category} s={36} />
          <h2 style={{ margin: 0, color: C.accent, fontSize: 20 }}>{catInfo?.label}</h2>
        </div>
        <label style={S.label}>Describe the issue</label>
        <textarea
          value={description}
          onChange={(e) => { if (e.target.value.length <= MAX_CHARS) setDescription(e.target.value); }}
          placeholder={TS_PLACEHOLDERS[category]}
          style={{ ...S.input, height: 120, resize: "vertical", marginBottom: 4, fontFamily: "inherit" }}
        />
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
          <span style={{ fontSize: 11, color: description.length > 450 ? C.danger : C.muted }}>{description.length}/{MAX_CHARS}</span>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={S.label}>Photo (optional)</label>
          {imageData ? (
            <div style={{ position: "relative", display: "inline-block" }}>
              <img src={`data:image/jpeg;base64,${imageData}`} alt="Issue" style={{ width: 120, height: 90, objectFit: "cover", borderRadius: 12, border: `1px solid ${C.mutedLight}` }} />
              <button onClick={() => setImageData(null)} style={{
                position: "absolute", top: -6, right: -6, width: 22, height: 22,
                borderRadius: "50%", backgroundColor: C.danger, color: C.white, border: "none",
                fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}>✕</button>
            </div>
          ) : (
            <button onClick={() => fileRef.current?.click()} style={{ ...S.editActionBtn, width: "auto", padding: "8px 16px", display: "inline-block" }}>
              📷 Add Photo
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} style={{ display: "none" }} />
        </div>
        {error && <p style={{ color: C.danger, fontSize: 13, marginBottom: 12 }}>{error}</p>}
        <button
          onClick={handleSubmit}
          disabled={!description.trim() || loading}
          style={{ ...S.saveBtn, opacity: description.trim() && !loading ? 1 : 0.5, marginTop: 0 }}
        >
          {loading ? "Getting advice..." : "Get Help"}
        </button>
      </div>
    );
  }

  /* Response View */
  if (stage === "response" && response) {
    const catInfo = TS_CATEGORIES.find((c) => c.id === category);
    return (
      <div style={S.homeContent}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <TsCategoryIcon category={category} s={32} />
          <h2 style={{ margin: 0, color: C.accent, fontSize: 18, flex: 1 }}>{catInfo?.label} Help</h2>
        </div>

        {/* Try This */}
        <div style={{ backgroundColor: "#F0F7EA", border: "1px solid #D4E4C8", borderRadius: 16, padding: "16px 18px", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 16 }}>✅</span>
            <span style={{ fontWeight: 700, color: C.success, fontSize: 15 }}>Try This</span>
          </div>
          {response.tryThis.map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <span style={{
                backgroundColor: C.success, color: C.white, fontSize: 11, fontWeight: 700,
                width: 22, height: 22, borderRadius: "50%", display: "flex",
                alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>{i + 1}</span>
              <p style={{ margin: 0, fontSize: 14, color: C.accent, lineHeight: 1.45 }}>{item}</p>
            </div>
          ))}
        </div>

        {/* Watch Out For */}
        <div style={{ backgroundColor: "#FEF3E2", border: "1px solid #F0D9B5", borderRadius: 16, padding: "16px 18px", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 16 }}>⚠️</span>
            <span style={{ fontWeight: 700, color: "#C8850A", fontSize: 15 }}>Watch Out For</span>
          </div>
          {response.watchOutFor.map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <span style={{ color: "#C8850A", fontSize: 14, fontWeight: 700 }}>•</span>
              <p style={{ margin: 0, fontSize: 14, color: C.accent, lineHeight: 1.45 }}>{item}</p>
            </div>
          ))}
        </div>

        {/* Follow-up */}
        {followUpsUsed < MAX_FOLLOWUPS ? (
          <div style={{ marginBottom: 16 }}>
            <label style={{ ...S.label, display: "flex", justifyContent: "space-between" }}>
              <span>Need to clarify something?</span>
              <span style={{ fontWeight: 400, color: C.muted }}>{MAX_FOLLOWUPS - followUpsUsed} left</span>
            </label>
            <textarea
              value={followUp}
              onChange={(e) => { if (e.target.value.length <= MAX_CHARS) setFollowUp(e.target.value); }}
              placeholder="Add more detail or ask a follow-up..."
              style={{ ...S.input, height: 70, resize: "vertical", marginBottom: 8, fontFamily: "inherit" }}
            />
            {error && <p style={{ color: C.danger, fontSize: 13, marginBottom: 8 }}>{error}</p>}
            <button
              onClick={handleFollowUp}
              disabled={!followUp.trim() || loading}
              style={{ ...S.editActionBtn, opacity: followUp.trim() && !loading ? 1 : 0.5 }}
            >
              {loading ? "Updating advice..." : "Update Advice"}
            </button>
          </div>
        ) : (
          <p style={{ textAlign: "center", padding: "8px 0 12px", color: C.muted, fontSize: 13 }}>
            You've used all {MAX_FOLLOWUPS} follow-ups for this session.
          </p>
        )}

        <button onClick={handleDone} style={{ ...S.saveBtn, marginTop: 4 }}>Done — Save to Pawprints</button>
        <p style={{ fontSize: 11, color: C.muted, textAlign: "center", marginTop: 8 }}>
          You can find this advice again in the Pawprints tab.
        </p>
      </div>
    );
  }

  return null;
}

