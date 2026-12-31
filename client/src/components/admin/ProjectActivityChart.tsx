import { useState } from 'react';
import type { ProjectActivityPoint } from '../../types/admin';

interface ProjectActivityChartProps {
  data: ProjectActivityPoint[];
}

export function ProjectActivityChart({ data }: ProjectActivityChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-sm text-slate-500">
        No project activity data available for this timeframe.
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

  const maxVal = Math.max(
    ...data.flatMap((d) => [d.activeJobs, d.activeProjects, d.completedProjects]),
    10
  );
  const yTicks = [0, 0.33, 0.66, 1].map((t) => Math.round(maxVal * t));
  const yFor = (val: number) => padTop + plotH - (val / maxVal) * plotH;
  const barHeight = (val: number) => Math.max(2, (val / maxVal) * plotH);

  const groupW = plotW / data.length;
  const barW = Math.min(18, Math.max(8, (groupW * 0.65) / 3));
  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : data[data.length - 1];

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Project Activity</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Active jobs, ongoing projects, and completed milestones
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-brand-600" />
            Projects ({activePoint.activeProjects.toLocaleString()})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" />
            Jobs ({activePoint.activeJobs.toLocaleString()})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Completed ({activePoint.completedProjects.toLocaleString()})
          </span>
        </div>
      </div>

      <div className="mt-4 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-60 w-full min-w-[420px]"
          role="img"
          aria-label="Project activity bar chart"
          onMouseLeave={() => setHoveredIndex(null)}
        >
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

          {/* Grouped bars */}
          {data.map((point, index) => {
            const centerX = padLeft + index * groupW + groupW / 2;
            const totalBarsW = barW * 3 + 8;
            const startX = centerX - totalBarsW / 2;
            const isHovered = hoveredIndex === index;

            return (
              <g
                key={point.label}
                onMouseEnter={() => setHoveredIndex(index)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <rect
                    x={padLeft + index * groupW + 4}
                    y={padTop}
                    width={groupW - 8}
                    height={plotH}
                    rx="6"
                    fill="#f8fafc"
                  />
                )}

                <rect
                  x={startX}
                  y={yFor(point.activeProjects)}
                  width={barW}
                  height={barHeight(point.activeProjects)}
                  rx="3"
                  fill="#4f46e5"
                />
                <rect
                  x={startX + barW + 4}
                  y={yFor(point.activeJobs)}
                  width={barW}
                  height={barHeight(point.activeJobs)}
                  rx="3"
                  fill="#0ea5e9"
                />
                <rect
                  x={startX + (barW + 4) * 2}
                  y={yFor(point.completedProjects)}
                  width={barW}
                  height={barHeight(point.completedProjects)}
                  rx="3"
                  fill="#10b981"
                />

                <text
                  x={centerX}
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
