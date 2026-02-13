import { useState, useEffect } from 'react';
import { C } from '../constants';
import { S } from '../styles';
import { isProfileComplete, fmtTime, getNextUpBlock } from '../utils';
import { BlockTypeIcon, PawIcon, DogHouseIcon } from './icons';
import LoadingView from './LoadingView';
import ErrorView from './ErrorView';
import ProfileChangedBanner from './ProfileChangedBanner';
import SmartTipCard from './SmartTipCard';

export default function HomeView({
  profile, onUpdate, routine, onViewRoutine, onGenerate,
  generating, genError, onRetryGenerate, onBackToProfile,
  showProfileBanner, onRegenerate, onDismissBanner,
}) {
  const complete = isProfileComplete(profile);
  const hasName = profile?.name?.trim();
  const displayName = hasName ? profile.name : "Your Puppy";
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!routine) return;
    const iv = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(iv);
  }, [routine]);

  const nextUp = routine ? getNextUpBlock(routine.timeBlocks) : null;
  const statusLabel = nextUp?.status === "now" ? "Happening Now" : nextUp?.status === "next" ? "Coming Up Next" : "First Up Tomorrow";
  const statusColor = nextUp?.status === "now" ? C.success : C.primary;
  const wakeBeforeBed = profile ? profile.wakeTime < profile.bedTime : true;
  const canGenerate = complete && wakeBeforeBed;

  if (generating) return <div style={S.homeContent}><LoadingView puppyName={displayName} /></div>;
  if (genError) return <div style={S.homeContent}><ErrorView onRetry={onRetryGenerate} onBack={onBackToProfile} /></div>;

  return (
    <div style={S.homeContent}>
      {/* Header */}
      <div style={S.header}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, color: C.accent }}>Welcome home, {displayName}!</h1>
          {hasName && profile.breed && (
            <p style={{ margin: "2px 0 0", fontSize: 13, color: C.muted }}>
              {profile.age ? `${profile.age} ${profile.ageUnit} old` : ""}
              {profile.age && profile.breed ? " · " : ""}
              {profile.breed}
            </p>
          )}
        </div>
        <button onClick={onUpdate} style={S.updateBtn}>{profile ? "Update" : "Set Up"}</button>
      </div>

      {/* Photo */}
      <div style={S.photoArea}>
        {profile?.photo ? (
          <img src={profile.photo} alt={displayName} style={{ width: 120, height: 120, borderRadius: "50%", objectFit: "cover", border: `3px solid ${C.primary}` }} />
        ) : (
          <div style={S.photoPlaceholder}><DogHouseIcon size={70} /></div>
        )}
      </div>

      {/* Profile Changed Banner */}
      {showProfileBanner && routine && <ProfileChangedBanner onRegenerate={onRegenerate} onDismiss={onDismissBanner} />}

      {/* Routine Card */}
      {routine && nextUp ? (<>
        <div onClick={onViewRoutine} style={{ cursor: "pointer" }}>
          <div style={S.mainCard}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%", backgroundColor: statusColor,
                boxShadow: nextUp.status === "now" ? `0 0 8px ${statusColor}` : "none",
              }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: statusColor, textTransform: "uppercase", letterSpacing: 0.5 }}>
                {statusLabel}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <BlockTypeIcon type={nextUp.block.type} s={52} />
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 700, color: C.accent, fontSize: 16 }}>{nextUp.block.label}</p>
                <p style={{ margin: "2px 0 0", fontSize: 13, color: C.muted }}>
                  {fmtTime(nextUp.block.startTime)} – {fmtTime(nextUp.block.endTime)}
                </p>
                {nextUp.block.notes && <p style={{ margin: "4px 0 0", fontSize: 12, color: C.muted, lineHeight: 1.3 }}>{nextUp.block.notes}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Summary Strip */}
        <div style={{ display: "flex", justifyContent: "center", gap: 10, padding: "14px 0", marginTop: 4, flexWrap: "wrap" }}>
          {[
            { type: "potty", label: "potty" }, { type: "meal", label: "meals" },
            { type: "training", label: "training" }, { type: "nap", label: "naps" },
            { type: "play", label: "play" }, { type: "freeTime", label: "free" },
          ].map((s) => {
            const count = routine.timeBlocks.filter((b) => b.type === s.type).length;
            if (!count) return null;
            return (
              <div key={s.type} style={{
                display: "flex", alignItems: "center", gap: 5,
                backgroundColor: C.surface, border: `1px solid ${C.mutedLight}`,
                borderRadius: 20, padding: "5px 12px",
              }}>
                <BlockTypeIcon type={s.type} s={18} />
                <span style={{ fontSize: 12, fontWeight: 600, color: C.accent }}>{count}</span>
                <span style={{ fontSize: 11, color: C.muted }}>{s.label}</span>
              </div>
            );
          })}
        </div>

        <SmartTipCard routine={routine} />
        <div style={{ textAlign: "center", padding: "12px 0", marginTop: 4 }}>
          <p style={{ fontSize: 13, color: C.primary, fontWeight: 600, margin: 0, cursor: "pointer" }} onClick={onViewRoutine}>
            View full routine →
          </p>
        </div>
      </>) : routine && !nextUp ? (
        <div style={S.mainCard}>
          <div style={{ textAlign: "center", padding: "20px 10px" }}>
            <PawIcon s={36} color={C.muted} />
            <p style={{ color: C.accent, fontSize: 16, fontWeight: 600, margin: "12px 0 8px" }}>Routine is empty</p>
            <p style={{ color: C.muted, fontSize: 14, margin: "0 0 20px" }}>Edit your routine to add time blocks, or re-generate.</p>
            <button onClick={onViewRoutine} style={{ ...S.generateBtn, padding: "10px 24px", fontSize: 14 }}>View Routine</button>
          </div>
        </div>
      ) : (
        <div style={S.mainCard}>
          <div style={{ textAlign: "center", padding: "20px 10px" }}>
            <PawIcon s={36} color={C.muted} />
            <p style={{ color: C.accent, fontSize: 16, fontWeight: 600, margin: "12px 0 8px" }}>
              {displayName} doesn't know what to do yet...
            </p>
            <p style={{ color: C.muted, fontSize: 14, margin: "0 0 20px" }}>Help {displayName} start today!</p>
            <button
              disabled={!canGenerate}
              onClick={onGenerate}
              style={{ ...S.generateBtn, opacity: canGenerate ? 1 : 0.5, cursor: canGenerate ? "pointer" : "not-allowed" }}
            >
              Generate Routine
            </button>
            {!complete && <p style={{ fontSize: 11, color: C.muted, marginTop: 8 }}>Complete your puppy's profile to get started</p>}
            {complete && !wakeBeforeBed && <p style={{ fontSize: 11, color: C.danger, marginTop: 8 }}>Fix wake/bed times in your profile first</p>}
          </div>
        </div>
      )}
    </div>
  );
}

