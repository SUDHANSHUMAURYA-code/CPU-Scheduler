/**
 * GanttChart — SVG-based Gantt timeline with:
 *  - Proportional time scaling
 *  - Color-coded process blocks
 *  - Time axis with tick marks
 *  - Hover tooltips
 *  - Responsive / scrollable on mobile
 *  - Smooth entrance animation per block
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';

const BLOCK_H    = 40;   // height of each process bar
const AXIS_H     = 28;   // height of time axis below bars
const PADDING_Y  = 14;   // top padding
const LABEL_W    = 0;    // left label area (we label inside bars)
const MIN_SCALE  = 28;   // minimum px per time unit
const MAX_SCALE  = 80;   // maximum px per time unit

function buildScale(totalTime, containerW) {
  if (totalTime <= 0) return MIN_SCALE;
  const natural = (containerW - LABEL_W - 24) / totalTime;
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, natural));
}

export default function GanttChart({ gantt, colorMap }) {
  const wrapRef      = useRef(null);
  const [svgW, setSvgW] = useState(600);
  const [tooltip, setTooltip] = useState(null); // { x, y, seg }

  const totalTime = gantt.length ? gantt[gantt.length - 1].end : 0;

  const recompute = useCallback(() => {
    if (!wrapRef.current) return;
    const w = wrapRef.current.clientWidth;
    setSvgW(Math.max(w, 320));
  }, []);

  useEffect(() => {
    recompute();
    const ro = new ResizeObserver(recompute);
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [recompute]);

  if (!gantt.length || totalTime === 0) return null;

  const scale  = buildScale(totalTime, svgW);
  const chartW = Math.max(totalTime * scale + LABEL_W + 24, svgW);
  const svgH   = PADDING_Y + BLOCK_H + AXIS_H + 8;

  // Tick step: aim for ~50–80px between major ticks
  const rawStep   = Math.ceil(50 / scale);
  const tickStep  = Math.max(1, rawStep);

  // Collect major tick positions
  const ticks = [];
  for (let t = 0; t <= totalTime; t += tickStep) ticks.push(t);
  if (!ticks.includes(totalTime)) ticks.push(totalTime);

  const toX = (t) => LABEL_W + t * scale;

  return (
    <div>
      {/* Scrollable container */}
      <div
        ref={wrapRef}
        className="gantt-wrapper"
        style={{ position: 'relative' }}
      >
        <svg
          width={chartW}
          height={svgH}
          viewBox={`0 0 ${chartW} ${svgH}`}
          style={{ display: 'block', overflow: 'visible' }}
          aria-label="Gantt Chart"
        >
          <defs>
            {/* Clip so bars don't overflow */}
            <clipPath id="gantt-clip">
              <rect x={LABEL_W} y={0} width={chartW - LABEL_W} height={svgH} />
            </clipPath>
          </defs>

          {/* ── Process Blocks ── */}
          <g clipPath="url(#gantt-clip)">
            {gantt.map((seg, i) => {
              const x = toX(seg.start);
              const w = Math.max((seg.end - seg.start) * scale - 2, 1);
              const y = PADDING_Y;
              const color  = seg.isIdle ? '#1a2235' : (colorMap[seg.pid] || '#3b82f6');
              const border = seg.isIdle ? '#2a3650' : color;
              const label  = seg.isIdle ? '—' : seg.pid;
              const textColor = seg.isIdle ? '#4b5563' : '#fff';

              return (
                <g
                  key={`${seg.pid}-${seg.start}-${i}`}
                  style={{ cursor: seg.isIdle ? 'default' : 'pointer' }}
                  onMouseEnter={(e) => {
                    if (!seg.isIdle) {
                      const rect = wrapRef.current?.getBoundingClientRect();
                      setTooltip({
                        x: x + w / 2,
                        y: PADDING_Y - 8,
                        seg,
                      });
                    }
                  }}
                  onMouseLeave={() => setTooltip(null)}
                >
                  {/* Block fill */}
                  <rect
                    x={x + 1}
                    y={y}
                    width={w}
                    height={BLOCK_H}
                    rx={6}
                    fill={seg.isIdle ? color : `${color}cc`}
                    stroke={border}
                    strokeWidth={seg.isIdle ? 1 : 1.5}
                    style={{
                      transition: 'opacity 0.15s',
                    }}
                  />

                  {/* Highlight top edge for non-idle */}
                  {!seg.isIdle && w > 8 && (
                    <rect
                      x={x + 1}
                      y={y}
                      width={w}
                      height={3}
                      rx={6}
                      fill={color}
                      opacity={0.6}
                    />
                  )}

                  {/* Label inside block */}
                  {w > 20 && (
                    <text
                      x={x + 1 + w / 2}
                      y={y + BLOCK_H / 2 + 4.5}
                      textAnchor="middle"
                      fill={textColor}
                      fontSize={w > 36 ? 12 : 9}
                      fontWeight={700}
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {label}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* ── Time Axis ── */}
          <g>
            {/* Axis baseline */}
            <line
              x1={toX(0)}
              y1={PADDING_Y + BLOCK_H}
              x2={toX(totalTime)}
              y2={PADDING_Y + BLOCK_H}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={1}
            />

            {/* Tick marks + labels */}
            {ticks.map(t => {
              const x = toX(t);
              const isMajor = t % (tickStep * 5) === 0 || t === 0 || t === totalTime;
              return (
                <g key={t}>
                  <line
                    x1={x}
                    y1={PADDING_Y + BLOCK_H}
                    x2={x}
                    y2={PADDING_Y + BLOCK_H + (isMajor ? 8 : 4)}
                    stroke={isMajor ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.07)'}
                    strokeWidth={isMajor ? 1.5 : 1}
                  />
                  <text
                    x={x}
                    y={PADDING_Y + BLOCK_H + AXIS_H - 4}
                    textAnchor="middle"
                    fill={isMajor ? '#6b7280' : 'transparent'}
                    fontSize={10}
                    fontFamily="'JetBrains Mono', monospace"
                  >
                    {t}
                  </text>
                </g>
              );
            })}

            {/* Segment boundary ticks (start/end of each block) */}
            {gantt.map((seg, i) => {
              const positions = i === 0
                ? [seg.start, seg.end]
                : [seg.end];
              return positions.map(t => {
                const x = toX(t);
                return (
                  <line
                    key={`${seg.pid}-${t}-boundary`}
                    x1={x}
                    y1={PADDING_Y + BLOCK_H}
                    x2={x}
                    y2={PADDING_Y + BLOCK_H + 5}
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth={1}
                  />
                );
              });
            })}
          </g>

          {/* ── Tooltip ── */}
          {tooltip && (() => {
            const seg = tooltip.seg;
            const duration = seg.end - seg.start;
            const tx = Math.min(Math.max(tooltip.x, 60), chartW - 60);
            const ty = tooltip.y - 48;
            const color = colorMap[seg.pid] || '#3b82f6';
            return (
              <g style={{ pointerEvents: 'none' }}>
                <rect
                  x={tx - 52}
                  y={ty}
                  width={104}
                  height={42}
                  rx={6}
                  fill="#0d1220"
                  stroke={color}
                  strokeWidth={1}
                  opacity={0.95}
                />
                <text x={tx} y={ty + 14} textAnchor="middle" fill={color}
                  fontSize={11} fontWeight={700} fontFamily="'JetBrains Mono', monospace">
                  {seg.pid}
                </text>
                <text x={tx} y={ty + 28} textAnchor="middle" fill="#94a3b8"
                  fontSize={9.5} fontFamily="'JetBrains Mono', monospace">
                  {seg.start}→{seg.end} ({duration}u)
                </text>
              </g>
            );
          })()}
        </svg>
      </div>

      {/* ── Legend ── */}
      <div className="gantt-legend">
        {Object.entries(colorMap).map(([pid, color]) => (
          <div key={pid} className="legend-item">
            <span className="legend-swatch" style={{ background: color }} />
            {pid}
          </div>
        ))}
        <div className="legend-item">
          <span className="legend-swatch" style={{ background: '#1a2235', border: '1px solid #2a3650' }} />
          IDLE
        </div>
      </div>
    </div>
  );
}
