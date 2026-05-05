/**
 * CompareView — Side-by-side comparison of all scheduling algorithms.
 * Highlights best (lowest) Avg WT and Avg TAT per metric.
 */

import React from 'react';

function CompareCard({ data, isBestWT, isBestTAT, index }) {
  return (
    <div
      className="compare-card animate-fadeUp"
      style={{
        animationDelay: `${index * 60}ms`,
        borderColor: (isBestWT || isBestTAT) ? 'rgba(16,185,129,0.3)' : undefined,
      }}
    >
      {/* Title row */}
      <div className="compare-card-title">
        <span
          style={{
            width: 10, height: 10, borderRadius: 3,
            background: data.color, display: 'inline-block', flexShrink: 0,
          }}
        />
        <span style={{ color: 'var(--text-primary)', letterSpacing: '-0.1px' }}>
          {data.label}
        </span>
      </div>

      {/* Metrics */}
      <div className="compare-row">
        <span className="compare-row-label">Avg Wait</span>
        <span className="compare-row-val" style={{ color: isBestWT ? 'var(--accent-emerald)' : 'var(--text-primary)' }}>
          {data.avgWT}
          {isBestWT && <span className="best-tag" style={{ marginLeft: 6 }}>BEST</span>}
        </span>
      </div>

      <div className="compare-row">
        <span className="compare-row-label">Avg TAT</span>
        <span className="compare-row-val" style={{ color: isBestTAT ? 'var(--accent-emerald)' : 'var(--text-primary)' }}>
          {data.avgTAT}
          {isBestTAT && <span className="best-tag" style={{ marginLeft: 6 }}>BEST</span>}
        </span>
      </div>

      <div className="compare-row">
        <span className="compare-row-label">Throughput</span>
        <span className="compare-row-val">{data.throughput}</span>
      </div>

      <div className="compare-row">
        <span className="compare-row-label">CPU Util.</span>
        <span className="compare-row-val">{data.cpuUtil}%</span>
      </div>
    </div>
  );
}

export default function CompareView({ compareData, onRunCompare }) {
  if (!compareData.length) {
    return (
      <div className="card animate-fadeIn">
        <div className="card-header">
          <div className="card-title">
            <span className="card-title-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
                <line x1="6"  y1="20" x2="6"  y2="14"/>
              </svg>
            </span>
            Algorithm Comparison
          </div>
          <button className="btn btn-primary" onClick={onRunCompare} style={{ fontSize: '12px', padding: '7px 14px' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            Run Comparison
          </button>
        </div>
        <div className="card-body">
          <div className="empty-state">
            <div className="empty-state-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
                <line x1="6"  y1="20" x2="6"  y2="14"/>
              </svg>
            </div>
            <div className="empty-state-title">Compare All Algorithms</div>
            <div className="empty-state-sub">
              Add your processes on the left, then click "Run Comparison" to see all 6 scheduling algorithms side by side with performance metrics.
            </div>
          </div>
        </div>
      </div>
    );
  }

  const bestWT  = Math.min(...compareData.map(d => d.avgWT));
  const bestTAT = Math.min(...compareData.map(d => d.avgTAT));

  return (
    <div className="card animate-fadeIn">
      <div className="card-header">
        <div className="card-title">
          <span className="card-title-icon">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6"  y1="20" x2="6"  y2="14"/>
            </svg>
          </span>
          Algorithm Comparison
          <span style={{
            fontSize: '10px', fontFamily: 'var(--font-mono)',
            color: 'var(--text-muted)', fontWeight: 400, marginLeft: '4px',
          }}>
            — lower is better
          </span>
        </div>
        <button className="btn btn-ghost" onClick={onRunCompare} style={{ fontSize: '12px', padding: '6px 12px' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="23 4 23 10 17 10"/>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
          Re-run
        </button>
      </div>
      <div className="card-body">
        <div className="compare-cards-grid">
          {compareData.map((d, i) => (
            <CompareCard
              key={d.key}
              data={d}
              index={i}
              isBestWT={d.avgWT === bestWT}
              isBestTAT={d.avgTAT === bestTAT}
            />
          ))}
        </div>

        {/* Summary row */}
        <div style={{
          marginTop: '20px',
          padding: '12px 16px',
          background: 'rgba(16,185,129,0.06)',
          border: '1px solid rgba(16,185,129,0.15)',
          borderRadius: 'var(--radius-md)',
          fontSize: '12px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-secondary)',
          lineHeight: 1.7,
        }}>
          <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>Best Avg Wait: </span>
          {compareData.find(d => d.avgWT === bestWT)?.label} ({bestWT})
          &nbsp;&nbsp;·&nbsp;&nbsp;
          <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>Best Avg TAT: </span>
          {compareData.find(d => d.avgTAT === bestTAT)?.label} ({bestTAT})
        </div>
      </div>
    </div>
  );
}
