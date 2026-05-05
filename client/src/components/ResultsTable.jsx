/**
 * ResultsTable — Detailed process results with inline bars,
 * footer averages, and color-coded PID indicators.
 */

import React from 'react';
import { computeAverages } from '../utils/helpers.js';

export default function ResultsTable({ results, colorMap }) {
  if (!results.length) return null;

  const { avgWT, avgTAT } = computeAverages(results);
  const maxWT  = Math.max(...results.map(r => r.wt),  1);
  const maxTAT = Math.max(...results.map(r => r.tat), 1);

  return (
    <div className="results-table-wrap">
      <table className="results-table">
        <thead>
          <tr>
            <th>Process</th>
            <th>Arrival</th>
            <th>Burst</th>
            <th>Start</th>
            <th>Finish</th>
            <th>Turnaround</th>
            <th>Waiting</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => {
            const color  = colorMap[r.pid] || '#3b82f6';
            const wtPct  = (r.wt  / maxWT)  * 72;
            const tatPct = (r.tat / maxTAT) * 72;

            return (
              <tr key={r.pid} className="animate-fadeUp" style={{ animationDelay: `${i * 40}ms` }}>
                {/* PID */}
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                    <span style={{
                      width: 8, height: 8, borderRadius: 2,
                      background: color, display: 'inline-block', flexShrink: 0,
                    }} />
                    <span style={{ fontWeight: 600 }}>{r.pid}</span>
                  </span>
                </td>

                <td style={{ color: 'var(--text-secondary)' }}>{r.at}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{r.bt}</td>
                <td>{r.start}</td>
                <td>{r.finish}</td>

                {/* Turnaround with bar */}
                <td>
                  <div className="val-bar-wrap">
                    <div
                      className="val-bar"
                      style={{
                        width: Math.max(tatPct, 2),
                        background: `${color}50`,
                        animationDelay: `${i * 40 + 200}ms`,
                      }}
                    />
                    <span style={{ color: 'var(--accent-violet)', fontWeight: 600 }}>{r.tat}</span>
                  </div>
                </td>

                {/* Waiting with bar */}
                <td>
                  <div className="val-bar-wrap">
                    <div
                      className="val-bar"
                      style={{
                        width: Math.max(wtPct, 2),
                        background: `${color}30`,
                        animationDelay: `${i * 40 + 250}ms`,
                      }}
                    />
                    <span style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>{r.wt}</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={5} style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: '11px' }}>
              Averages →
            </td>
            <td>
              <span style={{ fontWeight: 700, color: 'var(--accent-violet)' }}>{avgTAT}</span>
            </td>
            <td>
              <span style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{avgWT}</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
