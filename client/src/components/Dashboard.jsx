/**
 * Dashboard — Root layout component.
 * Orchestrates all panels: input sidebar, algorithm tabs,
 * Gantt chart, stats, results table, and compare view.
 */

import React from 'react';
import AlgorithmTabs from './AlgorithmTabs.jsx';
import ProcessTable  from './ProcessTable.jsx';
import GanttChart    from './GanttChart.jsx';
import StatsCards    from './StatsCards.jsx';
import ResultsTable  from './ResultsTable.jsx';
import CompareView   from './CompareView.jsx';
import { useScheduler } from '../hooks/useScheduler.js';
import { algoLabel } from '../utils/helpers.js';

// ── Inline SVG icons (avoids extra dependency) ────────────────
const IconPlay = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const IconPlus = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const IconShuffle = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/>
    <polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>
    <line x1="4" y1="4" x2="9" y2="9"/>
  </svg>
);
const IconReset = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/>
  </svg>
);
const IconDownloadCSV = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);
const IconCode = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
  </svg>
);

// ── Info blurbs per algorithm ─────────────────────────────────
const ALGO_INFO = {
  FCFS: {
    title: 'First Come First Serve',
    body: 'Non-preemptive. Processes run in arrival order. Simple but prone to the convoy effect — short jobs may wait behind long ones.',
  },
  SJF: {
    title: 'Shortest Job First',
    body: 'Non-preemptive: picks shortest burst at idle points. Preemptive (SRTF): preempts when a shorter job arrives. Minimizes average waiting time.',
  },
  Priority: {
    title: 'Priority Scheduling',
    body: 'Lower number = higher priority. Non-preemptive picks best at idle. Preemptive can evict running process. Risk: starvation of low-priority jobs.',
  },
  RR: {
    title: 'Round Robin',
    body: 'Each process gets a fixed time quantum. Fairest algorithm — no starvation. Small quantum → high context switching. Large quantum → approaches FCFS.',
  },
  Compare: {
    title: 'Algorithm Comparison',
    body: 'Runs all 6 scheduling variants on the same process set. Compare Avg WT, Avg TAT, Throughput, and CPU Utilization simultaneously.',
  },
};

// ── Empty State (right panel) ─────────────────────────────────
function EmptyResults() {
  return (
    <div className="card animate-fadeIn">
      <div className="empty-state" style={{ padding: '72px 32px' }}>
        <div className="empty-state-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <rect x="2" y="3" width="20" height="14" rx="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
        </div>
        <div className="empty-state-title">Ready to Simulate</div>
        <div className="empty-state-sub">
          Add processes in the left panel, choose an algorithm, and click <strong style={{ color: 'var(--text-primary)' }}>Run Simulation</strong> to see the Gantt chart and performance metrics.
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────
export default function Dashboard() {
  const s = useScheduler();
  const isCompare = s.algo === 'Compare';
  const info = ALGO_INFO[s.algo];

  return (
    <div className="app-shell">

      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo">⚡</div>
          <div>
            <div className="header-title">CPU Scheduler</div>
            <div className="header-subtitle">process simulation dashboard</div>
          </div>
        </div>
        <div className="header-right">
          <div className="status-chip">
            <span className="status-dot" />
            ONLINE
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="app-main">

        {/* ── Algorithm Tabs ── */}
        <AlgorithmTabs
          algo={s.algo}
          subMode={s.subMode}
          quantum={s.quantum}
          onAlgoChange={s.setAlgo}
          onSubModeChange={s.setSubMode}
          onQuantumChange={s.setQuantum}
        />

        {/* ── Dashboard Grid ── */}
        <div className="dashboard-grid">

          {/* ─────────────── LEFT: INPUT PANEL ─────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Process Input Card */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <span className="card-title-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 3H8L2 7h20z"/>
                    </svg>
                  </span>
                  Process Queue
                </div>
                <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                  {s.processes.length} process{s.processes.length !== 1 ? 'es' : ''}
                </span>
              </div>

              <div className="card-body">
                {/* Error alert */}
                {s.error && (
                  <div className="alert alert-error">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}>
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    {s.error}
                  </div>
                )}

                <ProcessTable
                  processes={s.processes}
                  algo={s.algo}
                  onUpdate={s.updateProcess}
                  onAdd={s.addProcess}
                  onRemove={s.removeProcess}
                />

                {/* Add / Random row */}
                <div className="btn-row" style={{ marginBottom: '12px' }}>
                  <button className="btn btn-secondary" onClick={s.addProcess}>
                    <IconPlus /> Add Row
                  </button>
                  <button className="btn btn-ghost" onClick={s.generateRandom}>
                    <IconShuffle /> Random
                  </button>
                </div>

                <hr className="divider" />

                {/* Run / Reset */}
                <div className="btn-row" style={{ marginBottom: '10px' }}>
                  {isCompare ? (
                    <button
                      className="btn btn-primary"
                      onClick={s.runCompare}
                      disabled={s.isRunning}
                    >
                      <IconPlay />
                      {s.isRunning ? 'Running…' : 'Compare All'}
                    </button>
                  ) : (
                    <button
                      className="btn btn-primary"
                      onClick={s.run}
                      disabled={s.isRunning}
                    >
                      <IconPlay />
                      {s.isRunning ? 'Running…' : 'Run Simulation'}
                    </button>
                  )}
                  <button className="btn btn-danger" onClick={s.reset}>
                    <IconReset /> Reset
                  </button>
                </div>

                {/* Export row */}
                <div className="btn-row">
                  <button
                    className="btn btn-success"
                    onClick={s.exportCSV}
                    disabled={!s.hasRun}
                    title="Export results as CSV"
                  >
                    <IconDownloadCSV /> CSV
                  </button>
                  <button
                    className="btn btn-ghost"
                    onClick={s.exportJSON}
                    disabled={!s.hasRun}
                    title="Export results as JSON"
                  >
                    <IconCode /> JSON
                  </button>
                </div>
              </div>
            </div>

            {/* Algorithm Info Card */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <span className="card-title-icon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                  </span>
                  {info?.title}
                </div>
              </div>
              <div className="card-body">
                <p style={{ fontSize: '12px', lineHeight: '1.7', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                  {info?.body}
                </p>
              </div>
            </div>

          </div>
          {/* ─────────────── end LEFT ─────────────── */}

          {/* ─────────────── RIGHT: RESULTS ─────────────── */}
          <div className="results-col">

            {/* ── Compare mode ── */}
            {isCompare && (
              <CompareView
                compareData={s.compareData}
                onRunCompare={s.runCompare}
              />
            )}

            {/* ── Normal simulation results ── */}
            {!isCompare && (
              <>
                {!s.hasRun && <EmptyResults />}

                {s.hasRun && (
                  <>
                    {/* Stats */}
                    <StatsCards metrics={s.metrics} />

                    {/* Gantt Chart */}
                    <div className="card animate-fadeUp delay-2">
                      <div className="card-header">
                        <div className="card-title">
                          <span className="card-title-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                              <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
                              <line x1="6"  y1="20" x2="6"  y2="14"/>
                            </svg>
                          </span>
                          Gantt Chart
                        </div>
                        <span style={{
                          fontSize: '11px', fontFamily: 'var(--font-mono)',
                          color: 'var(--text-muted)', background: 'var(--bg-elevated)',
                          padding: '3px 8px', borderRadius: '99px', border: '1px solid var(--border-subtle)',
                        }}>
                          {algoLabel(s.algo, s.subMode)}
                        </span>
                      </div>
                      <div className="card-body">
                        <GanttChart gantt={s.gantt} colorMap={s.colorMap} />
                      </div>
                    </div>

                    {/* Results Table */}
                    <div className="card animate-fadeUp delay-3">
                      <div className="card-header">
                        <div className="card-title">
                          <span className="card-title-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                              <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>
                            </svg>
                          </span>
                          Process Details
                        </div>
                        <div style={{ display: 'flex', gap: '16px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                          <span>Avg WT: <strong style={{ color: 'var(--accent-blue)' }}>{s.metrics?.avgWT}</strong></span>
                          <span>Avg TAT: <strong style={{ color: 'var(--accent-violet)' }}>{s.metrics?.avgTAT}</strong></span>
                        </div>
                      </div>
                      <div className="card-body card-body-flush">
                        <ResultsTable results={s.results} colorMap={s.colorMap} />
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

          </div>
          {/* ─────────────── end RIGHT ─────────────── */}

        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="app-footer">
        CPU Scheduler · FCFS · SJF · Priority · Round Robin · v2.0
      </footer>

    </div>
  );
}
