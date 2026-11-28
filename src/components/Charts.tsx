import React, { useState } from 'react';

export interface DonutSegment {
  label: string;
  percentage: number;
  color: string;
  description?: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  centerLabel?: string;
  centerSublabel?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  size = 136,
  centerLabel,
  centerSublabel,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((acc, s) => acc + Math.max(0, s.percentage), 0) || 100;

  let cumulativeOffset = 0;
  const activeSegment = activeIndex !== null ? segments[activeIndex] : null;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#F3EEF8"
          strokeWidth={strokeWidth}
        />
        {segments.map((seg, idx) => {
          const fraction = Math.max(0, seg.percentage) / total;
          const dashLength = fraction * circumference;
          const dashOffset = -cumulativeOffset;
          cumulativeOffset += dashLength;
          const isActive = activeIndex === idx;

          return (
            <circle
              key={seg.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={seg.color}
              strokeWidth={isActive ? strokeWidth + 4 : strokeWidth}
              strokeDasharray={`${Math.max(0, dashLength - 1.5)} ${circumference}`}
              strokeDashoffset={dashOffset}
              className="cursor-pointer transition-all duration-150"
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
              onClick={() => setActiveIndex(activeIndex === idx ? null : idx)}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
        <span className="text-base font-bold text-[#1E285C] tabular-nums leading-tight">
          {activeSegment ? `${activeSegment.percentage}%` : centerLabel ?? `${segments[0]?.percentage ?? 0}%`}
        </span>
        <span className="text-[10px] font-medium text-[#28357A]/70 leading-tight line-clamp-1 max-w-[68px]">
          {activeSegment ? activeSegment.label : centerSublabel ?? 'Dominan'}
        </span>
      </div>
    </div>
  );
};

interface TrendPoint {
  label: string;
  value: number;
}

export const TrendLineChart: React.FC<{
  points: TrendPoint[];
  height?: number;
  lineColor?: string;
  fillColor?: string;
  unitSuffix?: string;
}> = ({
  points,
  height = 112,
  lineColor = '#B05B8E',
  fillColor = 'rgba(235, 122, 183, 0.22)',
  unitSuffix = '',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const width = 320;
  const padX = 16;
  const padTop = 18;
  const padBottom = 22;

  const safePoints = points.length > 0 ? points : [{ label: '-', value: 0 }];
  const maxVal = Math.max(...safePoints.map((p) => p.value), 10);
  const minVal = Math.min(...safePoints.map((p) => p.value), 0);
  const span = Math.max(maxVal - minVal, 1);

  const coords = safePoints.map((p, idx) => {
    const x =
      safePoints.length === 1
        ? width / 2
        : padX + (idx / (safePoints.length - 1)) * (width - padX * 2);
    const y =
      padTop + (1 - (p.value - minVal) / span) * (height - padTop - padBottom);
    return { x, y, ...p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padBottom).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padBottom).toFixed(1)} Z`;

  return (
    <div className="w-full select-none">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <line
          x1={padX}
          y1={height - padBottom}
          x2={width - padX}
          y2={height - padBottom}
          stroke="#F2D7E6"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <path d={areaPath} fill={fillColor} />
        <path
          d={linePath}
          fill="none"
          stroke={lineColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((c, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={c.label + idx}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(hoveredIdx === idx ? null : idx)}
            >
              <circle cx={c.x} cy={c.y} r={12} fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={isHovered ? 5 : 3.5}
                fill="#FFFFFF"
                stroke={lineColor}
                strokeWidth="2.2"
              />
              {isHovered && (
                <g transform={`translate(${Math.min(Math.max(c.x, 34), width - 34)}, ${Math.max(c.y - 12, 12)})`}>
                  <rect
                    x="-26"
                    y="-16"
                    width="52"
                    height="18"
                    rx="6"
                    fill="#1E285C"
                  />
                  <text
                    x="0"
                    y="-4"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="#FFFFFF"
                  >
                    {c.value.toLocaleString('id-ID')}{unitSuffix}
                  </text>
                </g>
              )}
              <text
                x={c.x}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fill="#64748B"
              >
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const HorizontalMetricBars: React.FC<{
  items: { label: string; value: number; maxValue?: number; suffix?: string; subtext?: string }[];
  barColor?: string;
}> = ({ items, barColor = '#28357A' }) => {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const max = item.maxValue ?? 100;
        const pct = Math.min(100, Math.max(4, (item.value / max) * 100));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#1E285C] truncate pr-2">{item.label}</span>
              <span className="font-mono font-semibold text-[#28357A] tabular-nums shrink-0">
                {item.value}{item.suffix ?? '%'}
                {item.subtext ? ` · ${item.subtext}` : ''}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F3EEF8] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: barColor }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
