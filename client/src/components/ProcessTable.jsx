/**
 * ProcessTable — Editable table for entering process parameters.
 * Handles dynamic row add/remove, inline validation styling,
 * and conditionally shows the Priority column.
 */

import React, { useCallback } from 'react';
import { PROCESS_COLORS } from '../utils/helpers.js';

// Column config — priority col is conditional
const BASE_COLS = [
  { key: 'pid',  label: 'PID',          type: 'text',   min: undefined, placeholder: 'P1' },
  { key: 'at',   label: 'Arrival',      type: 'number', min: 0,         placeholder: '0' },
  { key: 'bt',   label: 'Burst',        type: 'number', min: 1,         placeholder: '1' },
];
const PRIORITY_COL = { key: 'priority', label: 'Priority', type: 'number', min: 1, placeholder: '1' };

export default function ProcessTable({ processes, algo, onUpdate, onAdd, onRemove }) {
  const showPriority = algo === 'Priority';
  const cols = showPriority ? [...BASE_COLS, PRIORITY_COL] : BASE_COLS;

  const handleKey = useCallback((e) => {
    if (e.key === 'Enter') {
      // Move focus to next input or add row
      const inputs = Array.from(document.querySelectorAll('.cell-input'));
      const idx = inputs.indexOf(e.target);
      if (idx !== -1 && idx < inputs.length - 1) {
        inputs[idx + 1].focus();
      }
    }
  }, []);

  return (
    <div className="process-table-wrap">
      <table className="process-input-table">
        <thead>
          <tr>
            <th style={{ width: '40px' }}>#</th>
            {cols.map(c => (
              <th key={c.key}>{c.label}</th>
            ))}
            <th style={{ width: '32px' }}></th>
          </tr>
        </thead>
        <tbody>
          {processes.map((p, idx) => {
            const color = PROCESS_COLORS[idx % PROCESS_COLORS.length];
            return (
              <tr key={p._id}>
                {/* Row index / PID badge */}
                <td>
                  <span
                    className="pid-chip"
                    style={{
                      background: `${color}18`,
                      color,
                      border: `1px solid ${color}30`,
                    }}
                  >
                    {idx + 1}
                  </span>
                </td>

                {cols.map(col => (
                  <td key={col.key}>
                    <input
                      className="cell-input"
                      type={col.type}
                      min={col.min}
                      placeholder={col.placeholder}
                      value={p[col.key] ?? ''}
                      onChange={e => onUpdate(p._id, col.key, e.target.value)}
                      onKeyDown={handleKey}
                      aria-label={`${col.label} for process ${p.pid}`}
                      autoComplete="off"
                    />
                  </td>
                ))}

                {/* Delete button */}
                <td>
                  <button
                    className="row-del-btn"
                    onClick={() => onRemove(p._id)}
                    title={`Remove ${p.pid}`}
                    disabled={processes.length <= 1}
                    style={{ opacity: processes.length <= 1 ? 0.3 : 1 }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
