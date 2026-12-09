import { memo } from 'react';

function BarChart({ title, data, format = (v) => v }) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <figure style={{ margin: 0 }}>
      <figcaption style={{ fontWeight: 'bold', marginBottom: 8 }}>{title}</figcaption>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {data.map((d) => (
          <li key={d.label} style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span>{d.label}</span>
              <span>{format(d.value)}</span>
            </div>
            <div style={{ background: '#eee', borderRadius: 4, height: 16 }} aria-hidden="true">
              <div
                style={{
                  width: `${(d.value / max) * 100}%`,
                  background: '#4f46e5',
                  height: '100%',
                  borderRadius: 4,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export default memo(BarChart);