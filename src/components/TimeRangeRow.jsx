import { TIMES, C } from '../constants';
import { S } from '../styles';

export default function TimeRangeRow({ row, onChange, onRemove, canRemove }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
      <select value={row.start} onChange={(e) => onChange({ ...row, start: e.target.value })} style={S.selectSmall}>
        {TIMES.map((t) => <option key={t.val} value={t.val}>{t.label}</option>)}
      </select>
      <span style={{ color: C.accent, fontWeight: 600 }}>to</span>
      <select value={row.end} onChange={(e) => onChange({ ...row, end: e.target.value })} style={S.selectSmall}>
        {TIMES.map((t) => <option key={t.val} value={t.val}>{t.label}</option>)}
      </select>
      {row.start >= row.end && <span style={{ color: C.danger, fontSize: 12 }}>!</span>}
      {canRemove && <button onClick={onRemove} style={S.removeBtn}>✕</button>}
    </div>
  );
}

