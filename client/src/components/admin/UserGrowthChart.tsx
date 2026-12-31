import { useState } from 'react';
import type { UserGrowthPoint } from '../../types/admin';

interface UserGrowthChartProps {
  data: UserGrowthPoint[];
}

export function UserGrowthChart({ data }: UserGrowthChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-sm text-slate-500">
        No user growth data available for this timeframe.
      </div>
    );
  }

  const width = 600;
  const height = 240;
  const padLeft = 48;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(...data.map((d) => d.totalUsers));
  const minVal = Math.max(0, Math.min(...data.map((d) => d.clients)) * 0.85);
  const range = Math.max(1, maxVal - minVal);

  const xFor = (i: number) =>
    data.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (data.length - 1)) * plotW;
  const yFor = (val: number) => padTop + plotH - ((val - minVal) / range) * plotH;

  const buildLine = (values: number[]) =>
    values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(v).toFixed(1)}`).join(' ');

  const totalLine = buildLine(data.map((d) => d.totalUsers));
  const freelancerLine = buildLine(data.map((d) => d.freelancers));
  const clientLine = buildLine(data.map((d) => d.clients));

  const areaPath = `${totalLine} L ${xFor(data.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${xFor(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const yTicks = [0, 0.33, 0.66, 1].map((t) => Math.round(minVal + range * t));
  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : data[data.length - 1];

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">User Growth</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Total accounts, freelancers, and clients over time
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
            Total ({activePoint.totalUsers.toLocaleString()})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
            Freelancers ({activePoint.freelancers.toLocaleString()})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Clients ({activePoint.clients.toLocaleString()})
          </span>
        </div>
      </div>

      <div className="mt-4 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-60 w-full min-w-[420px]"
          role="img"
          aria-label="User growth line chart"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="wsTotalUsersFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal gridlines */}
          {yTicks.map((tick) => {
            const y = yFor(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px]"
                >
                  {tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick}
                </text>
              </g>
            );
          })}

          {/* Area fill under total users */}
          <path d={areaPath} fill="url(#wsTotalUsersFill)" />

          {/* Lines */}
          <path d={totalLine} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" />
          <path d={freelancerLine} fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" />
          <path d={clientLine} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />

          {/* Interactive points & x-axis labels */}
          {data.map((point, index) => {
            const x = xFor(index);
            const isHovered = hoveredIndex === index;
            return (
              <g
                key={point.label}
                onMouseEnter={() => setHoveredIndex(index)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={padTop + plotH}
                    stroke="#cbd5e1"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={x}
                  cy={yFor(point.totalUsers)}
                  r={isHovered ? 5 : 3}
                  fill="#4f46e5"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <circle
                  cx={x}
                  cy={yFor(point.freelancers)}
                  r={isHovered ? 4 : 2.5}
                  fill="#0ea5e9"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <circle
                  cx={x}
                  cy={yFor(point.clients)}
                  r={isHovered ? 4 : 2.5}
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={height - 10}
                  textAnchor="middle"
                  className={`text-[11px] ${isHovered ? 'fill-slate-900 font-semibold' : 'fill-slate-500'}`}
                >
                  {point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
