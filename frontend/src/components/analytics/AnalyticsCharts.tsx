import type { LabelCount, TrendPoint } from '../../types';

const PALETTE = [
  '#0F766E', // hope-700
  '#D97706', // warm-600
  '#0284C7', // sky-600
  '#059669', // emerald-600
  '#E11D48', // rose-600
  '#64748B', // slate-500
];

export function BarChartCard({
  title,
  items,
  emptyLabel = 'No data available for the selected filters.',
  color = '#0F766E',
}: {
  title: string;
  items: LabelCount[];
  emptyLabel?: string;
  color?: string;
}) {
  const maxValue = Math.max(1, ...items.map((i) => i.count));

  return (
    <div className="card-padded space-y-4">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">{emptyLabel}</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const pct = Math.max(2, Math.round((item.count / maxValue) * 100));
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-slate-700">
                    {item.label}
                  </span>
                  <span className="shrink-0 font-semibold text-slate-900">
                    {item.count}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DonutChartCard({
  title,
  items,
  emptyLabel = 'No data available yet.',
}: {
  title: string;
  items: LabelCount[];
  emptyLabel?: string;
}) {
  const total = items.reduce((sum, i) => sum + i.count, 0);
  const nonZero = items.filter((i) => i.count > 0);

  let cumulative = 0;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="card-padded space-y-4">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {total === 0 ? (
        <p className="text-sm text-slate-500">{emptyLabel}</p>
      ) : (
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative h-36 w-36 shrink-0">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="20"
              />
              {nonZero.map((item, idx) => {
                const fraction = item.count / total;
                const dash = fraction * circumference;
                const offset = -cumulative * circumference;
                cumulative += fraction;
                return (
                  <circle
                    key={item.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={PALETTE[idx % PALETTE.length]}
                    strokeWidth="20"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={offset}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-bold text-slate-900">
                {total}
              </span>
              <span className="text-[11px] text-slate-500">Total</span>
            </div>
          </div>

          <ul className="w-full space-y-2 text-xs">
            {items.map((item, idx) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 text-slate-700">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: PALETTE[idx % PALETTE.length],
                      }}
                    />
                    {item.label}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {item.count} ({pct}%)
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export function LineTrendCard({
  title,
  points,
  color = '#0F766E',
  emptyLabel = 'No dated records yet.',
}: {
  title: string;
  points: TrendPoint[];
  color?: string;
  emptyLabel?: string;
}) {
  const maxVal = Math.max(1, ...points.map((p) => p.count));
  const width = 420;
  const height = 140;
  const padX = 28;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * innerW;
    const y = padY + innerH - (p.count / maxVal) * innerH;
    return { x, y, ...p };
  });

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  return (
    <div className="card-padded space-y-4">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {points.length === 0 ? (
        <p className="text-sm text-slate-500">{emptyLabel}</p>
      ) : (
        <div className="space-y-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-36 w-full overflow-visible"
            role="img"
            aria-label={title}
          >
            <line
              x1={padX}
              y1={height - padY}
              x2={width - padX}
              y2={height - padY}
              stroke="#E2E8F0"
              strokeWidth="1"
            />
            {coords.length > 1 && (
              <polyline
                fill="none"
                stroke={color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyline}
              />
            )}
            {coords.map((c) => (
              <g key={c.month}>
                <circle cx={c.x} cy={c.y} r="4" fill={color} />
                <text
                  x={c.x}
                  y={c.y - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#0F172A"
                  fontWeight="600"
                >
                  {c.count}
                </text>
              </g>
            ))}
          </svg>
          <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-500">
            {points.map((p) => (
              <span key={p.month}>{p.month}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
