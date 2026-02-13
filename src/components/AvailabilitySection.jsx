import { C } from '../constants';
import { S } from '../styles';
import { emptyRow } from '../utils';
import TimeRangeRow from './TimeRangeRow';

export default function AvailabilitySection({ label, rows, onChange }) {
  const updateRow = (i, u) => {
    const n = [...rows];
    n[i] = u;
    onChange(n);
  };
  const removeRow = (i) => onChange(rows.filter((_, idx) => idx !== i));

  return (
    <div style={{ marginBottom: 16 }}>
      <label style={S.label}>{label}</label>
      <p style={{ fontSize: 12, color: C.muted, margin: "0 0 8px" }}>
        Add time windows when someone is home with the puppy
      </p>
      {rows.map((r, i) => (
        <TimeRangeRow
          key={r.id}
          row={r}
          onChange={(u) => updateRow(i, u)}
          onRemove={() => removeRow(i)}
          canRemove={rows.length > 1}
        />
      ))}
      <button onClick={() => onChange([...rows, emptyRow()])} style={S.addBtn}>
        + Add time block
      </button>
    </div>
  );
}

