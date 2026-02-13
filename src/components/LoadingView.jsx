import { useState, useEffect } from 'react';
import { C, LOADING_MSGS } from '../constants';

export default function LoadingView({ puppyName }) {
  const [msgIdx, setMsgIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setMsgIdx((i) => (i + 1) % LOADING_MSGS.length), 2500);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    const iv = setInterval(() => setProgress((p) => Math.min(p + Math.random() * 8 + 2, 92)), 400);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ padding: "60px 24px", textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 20 }}>🐾</div>
      <h2 style={{ color: C.accent, fontSize: 18, margin: "0 0 8px" }}>
        Building {puppyName}'s Routine
      </h2>
      <p style={{ color: C.muted, fontSize: 14, margin: "0 0 24px", minHeight: 20 }}>
        {LOADING_MSGS[msgIdx]}
      </p>
      <div style={{
        width: "70%", margin: "0 auto", height: 6,
        backgroundColor: C.mutedLight, borderRadius: 3, overflow: "hidden",
      }}>
        <div style={{
          width: `${progress}%`, height: "100%",
          backgroundColor: C.primary, borderRadius: 3, transition: "width 0.4s ease",
        }} />
      </div>
    </div>
  );
}

