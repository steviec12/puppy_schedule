import { C } from '../constants';
import { S } from '../styles';

export default function ErrorView({ onRetry, onBack }) {
  return (
    <div style={{ padding: "60px 24px", textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🐕‍🦺</div>
      <h2 style={{ color: C.accent, fontSize: 18, margin: "0 0 8px" }}>
        Oops! Your trainer got lost on a walk!
      </h2>
      <p style={{ color: C.muted, fontSize: 14, margin: "0 0 24px", lineHeight: 1.4 }}>
        Something went wrong generating the routine. Let's give it another try.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
        <button onClick={onRetry} style={{ ...S.generateBtn, padding: "12px 32px" }}>
          Try Again
        </button>
        <button onClick={onBack} style={{
          background: "none", border: "none", color: C.primary,
          fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
        }}>
          ← Back to Profile
        </button>
      </div>
    </div>
  );
}

