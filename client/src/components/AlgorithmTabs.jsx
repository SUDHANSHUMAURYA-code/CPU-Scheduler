/**
 * AlgorithmTabs — Top navigation for switching between algorithms
 * and the compare view.
 */

import React from 'react';

const TABS = [
  { key: 'FCFS',     label: 'FCFS',          desc: 'First Come First Serve' },
  { key: 'SJF',      label: 'SJF',           desc: 'Shortest Job First' },
  { key: 'Priority', label: 'Priority',      desc: 'Priority Scheduling' },
  { key: 'RR',       label: 'Round Robin',   desc: 'Time Quantum Based' },
];

export default function AlgorithmTabs({ algo, subMode, onAlgoChange, onSubModeChange, quantum, onQuantumChange }) {
  const isCompare = algo === 'Compare';

  return (
    <div style={{ marginBottom: '24px' }}>
      {/* Main tabs */}
      <div className="algo-tab-bar">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`algo-tab ${algo === t.key ? 'active' : ''}`}
            onClick={() => onAlgoChange(t.key)}
            title={t.desc}
          >
            {t.label}
          </button>
        ))}
        <button
          className={`algo-tab compare-tab ${isCompare ? 'active' : ''}`}
          onClick={() => onAlgoChange('Compare')}
          title="Compare all algorithms side by side"
        >
          ⚖ Compare All
        </button>
      </div>

      {/* Sub-mode chips for SJF / Priority */}
      {(algo === 'SJF' || algo === 'Priority') && (
        <div className="mode-chips animate-fadeIn">
          <button
            className={`mode-chip ${subMode === 'nonpreemptive' ? 'active' : ''}`}
            onClick={() => onSubModeChange('nonpreemptive')}
          >
            Non-Preemptive
          </button>
          <button
            className={`mode-chip ${subMode === 'preemptive' ? 'active' : ''}`}
            onClick={() => onSubModeChange('preemptive')}
          >
            Preemptive {algo === 'SJF' ? '(SRTF)' : ''}
          </button>
        </div>
      )}

      {/* Quantum input for RR */}
      {algo === 'RR' && (
        <div className="animate-fadeIn" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <label style={{
            fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)',
            textTransform: 'uppercase', letterSpacing: '0.8px',
            fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap',
          }}>
            Time Quantum
          </label>
          <input
            type="number"
            className="input"
            value={quantum}
            min={1}
            max={100}
            onChange={e => onQuantumChange(Math.max(1, parseInt(e.target.value) || 1))}
            style={{ width: '90px', textAlign: 'center' }}
            aria-label="Time Quantum"
          />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            units per slice
          </span>
        </div>
      )}
    </div>
  );
}
