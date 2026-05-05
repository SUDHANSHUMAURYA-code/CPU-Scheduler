/**
 * StatsCards — Performance metrics display grid.
 * Shows Avg Wait Time, Avg Turnaround, Throughput, CPU Utilization.
 */

import React, { useEffect, useRef, useState } from 'react';

// Animated counter hook
function useCountUp(target, duration = 600) {
  const [value, setValue] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const start = performance.now();
    const from  = 0;
    const to    = parseFloat(target) || 0;

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quart
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(+(from + (to - from) * eased).toFixed(2));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return value;
}

function StatCard({ label, value, unit, color, gradientVar, icon, delay = 0 }) {
  const animated = useCountUp(value, 700);

  return (
    <div
      className="stat-card animate-fadeUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className="stat-card-accent"
        style={{ background: gradientVar }}
      />

      <div
        className="stat-icon"
        style={{ background: `${color}14`, color }}
      >
        {icon}
      </div>

      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color }}>
        {animated}
        <span style={{ fontSize: '14px', marginLeft: '4px', fontWeight: 500, opacity: 0.7 }}>
          {unit}
        </span>
      </div>
    </div>
  );
}

export default function StatsCards({ metrics }) {
  if (!metrics) return null;

  const cards = [
    {
      label: 'Avg Wait Time',
      value: metrics.avgWT,
      unit:  'u',
      color: 'var(--accent-blue)',
      gradientVar: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
      ),
    },
    {
      label: 'Avg Turnaround',
      value: metrics.avgTAT,
      unit:  'u',
      color: 'var(--accent-violet)',
      gradientVar: 'linear-gradient(90deg, #8b5cf6, #e879f9)',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
        </svg>
      ),
    },
    {
      label: 'Throughput',
      value: metrics.throughput,
      unit:  '/u',
      color: 'var(--accent-emerald)',
      gradientVar: 'linear-gradient(90deg, #10b981, #06b6d4)',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
        </svg>
      ),
    },
    {
      label: 'CPU Utilization',
      value: metrics.cpuUtil,
      unit:  '%',
      color: 'var(--accent-amber)',
      gradientVar: 'linear-gradient(90deg, #f59e0b, #f43f5e)',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>
          <line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/>
          <line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/>
          <line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/>
          <line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>
        </svg>
      ),
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((c, i) => (
        <StatCard key={c.label} {...c} delay={i * 60} />
      ))}
    </div>
  );
}
