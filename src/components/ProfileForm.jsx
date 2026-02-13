import { useState, useEffect, useRef } from 'react';
import { TIMES, C, breeds, livingSituations } from '../constants';
import { S } from '../styles';
import { isProfileComplete, defaultProfile } from '../utils';
import { DogHouseIcon } from './icons';
import AvailabilitySection from './AvailabilitySection';
import ConfirmDialog from './ConfirmDialog';

export default function ProfileForm({ profile, onSave, onCancel, hasRoutine, onRegenerate }) {
  const [form, setForm] = useState(profile || defaultProfile());
  const [breedSearch, setBreedSearch] = useState(profile?.breed || "");
  const [showBreedDrop, setShowBreedDrop] = useState(false);
  const [showRegenConfirm, setShowRegenConfirm] = useState(false);
  const fileRef = useRef();
  const breedRef = useRef();
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const filteredBreeds = breeds.filter((b) => b.toLowerCase().includes(breedSearch.toLowerCase()));
  const wakeBeforeBed = form.wakeTime < form.bedTime;
  const formComplete = isProfileComplete(form);

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const canvas = document.createElement("canvas");
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        const max = 400;
        if (w > max || h > max) {
          if (w > h) { h = (h / w) * max; w = max; }
          else { w = (w / h) * max; h = max; }
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        set("photo", canvas.toDataURL("image/jpeg", 0.7));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const h = (e) => {
      if (breedRef.current && !breedRef.current.contains(e.target)) setShowBreedDrop(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div style={S.formWrapper}>
      <div style={S.formHeader}>
        <button onClick={onCancel} style={S.backBtn}>← Back</button>
        <h2 style={{ margin: 0, color: C.accent, fontSize: 20 }}>Puppy Profile</h2>
        <div style={{ width: 60 }} />
      </div>

      <div style={S.formBody}>
        {/* Photo Upload */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div onClick={() => fileRef.current?.click()} style={S.photoUpload}>
            {form.photo ? (
              <img src={form.photo} alt="Puppy" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
            ) : (
              <div style={{ textAlign: "center" }}>
                <DogHouseIcon size={50} />
                <p style={{ fontSize: 11, color: C.muted, margin: "4px 0 0" }}>Tap to upload</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
          {form.photo && (
            <button onClick={() => set("photo", null)} style={{ ...S.addBtn, color: C.danger, fontSize: 12, marginTop: 4 }}>
              Remove photo
            </button>
          )}
        </div>

        {/* Name */}
        <label style={S.label}>Puppy Name *</label>
        <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Buddy" style={S.input} />

        {/* Age */}
        <label style={S.label}>Age *</label>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <input type="number" min="1" max="120" value={form.age} onChange={(e) => set("age", e.target.value)} placeholder="e.g. 3" style={{ ...S.input, flex: 1, marginBottom: 0 }} />
          <select value={form.ageUnit} onChange={(e) => set("ageUnit", e.target.value)} style={{ ...S.select, flex: 1 }}>
            <option value="weeks">Weeks</option>
            <option value="months">Months</option>
          </select>
        </div>

        {/* Breed */}
        <label style={S.label}>Breed *</label>
        <div ref={breedRef} style={{ position: "relative", marginBottom: 16 }}>
          <input
            value={breedSearch}
            onChange={(e) => { setBreedSearch(e.target.value); set("breed", e.target.value); setShowBreedDrop(true); }}
            onFocus={() => setShowBreedDrop(true)}
            placeholder="Search or type breed..."
            style={{ ...S.input, marginBottom: 0 }}
          />
          {showBreedDrop && filteredBreeds.length > 0 && (
            <div style={S.breedDropdown}>
              {filteredBreeds.map((b) => (
                <div key={b} onClick={() => { set("breed", b); setBreedSearch(b); setShowBreedDrop(false); }} style={S.breedOption}>
                  {b}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Living Situation */}
        <label style={S.label}>Living Situation *</label>
        <select value={form.livingSituation} onChange={(e) => set("livingSituation", e.target.value)} style={S.select}>
          {livingSituations.map((l) => <option key={l.val} value={l.val}>{l.label}</option>)}
        </select>

        {/* Wake/Bed Times */}
        <div style={{ display: "flex", gap: 12, marginBottom: 4 }}>
          <div style={{ flex: 1 }}>
            <label style={S.label}>Wake Time *</label>
            <select value={form.wakeTime} onChange={(e) => set("wakeTime", e.target.value)} style={{ ...S.select, marginBottom: 0 }}>
              {TIMES.map((t) => <option key={t.val} value={t.val}>{t.label}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={S.label}>Bed Time *</label>
            <select value={form.bedTime} onChange={(e) => set("bedTime", e.target.value)} style={{ ...S.select, marginBottom: 0 }}>
              {TIMES.map((t) => <option key={t.val} value={t.val}>{t.label}</option>)}
            </select>
          </div>
        </div>
        {!wakeBeforeBed && <p style={{ fontSize: 12, color: C.danger, margin: "4px 0 12px" }}>Wake time must be before bed time</p>}
        {wakeBeforeBed && <div style={{ height: 12 }} />}

        {/* Availability */}
        <div style={{ borderTop: `1px solid ${C.mutedLight}`, paddingTop: 16, marginTop: 8 }}>
          <h3 style={{ margin: "0 0 4px", color: C.accent, fontSize: 16 }}>Availability</h3>
          <p style={{ fontSize: 12, color: C.muted, margin: "0 0 16px" }}>
            When is someone home with the puppy? Gaps are treated as alone time.
          </p>
          <AvailabilitySection label="Weekday (Mon–Fri)" rows={form.weekdayAvail} onChange={(r) => set("weekdayAvail", r)} />
          <AvailabilitySection label="Weekend (Sat–Sun)" rows={form.weekendAvail} onChange={(r) => set("weekendAvail", r)} />
        </div>

        {/* Save */}
        <button
          disabled={!formComplete}
          onClick={() => onSave(form)}
          style={{ ...S.saveBtn, opacity: formComplete ? 1 : 0.5, cursor: formComplete ? "pointer" : "not-allowed" }}
        >
          Save Profile
        </button>
        {!formComplete && (
          <p style={{ fontSize: 11, color: C.muted, textAlign: "center", marginTop: 6 }}>
            Complete all required fields to save
          </p>
        )}

        {/* Re-generate */}
        {hasRoutine && (
          <button
            onClick={() => setShowRegenConfirm(true)}
            style={{ ...S.saveBtn, backgroundColor: C.white, color: C.primary, border: `1.5px solid ${C.primary}`, marginTop: 10 }}
          >
            Re-generate Routine
          </button>
        )}
      </div>

      {showRegenConfirm && (
        <ConfirmDialog
          title="Re-generate Routine?"
          message="This will replace your current routine and any customizations. You can always re-customize the new routine."
          confirmLabel="Re-generate"
          onConfirm={() => { setShowRegenConfirm(false); onRegenerate(); }}
          onCancel={() => setShowRegenConfirm(false)}
        />
      )}
    </div>
  );
}

