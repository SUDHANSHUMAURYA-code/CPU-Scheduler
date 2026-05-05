/**
 * helpers.js — Shared utility functions for the CPU Scheduler
 */

import { fcfs }                                    from '../algorithms/fcfs.js';
import { sjfNonPreemptive, sjfPreemptive }         from '../algorithms/sjf.js';
import { priorityNonPreemptive, priorityPreemptive } from '../algorithms/priority.js';
import { roundRobin }                              from '../algorithms/roundRobin.js';

// ─── Process color palette ──────────────────────────────────
export const PROCESS_COLORS = [
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#10b981', // emerald
  '#f59e0b', // amber
  '#f43f5e', // rose
  '#a855f7', // purple
  '#14b8a6', // teal
  '#fb923c', // orange
  '#e879f9', // fuchsia
  '#34d399', // green
  '#60a5fa', // light blue
];

/**
 * Build a { pid → color } map for a list of processes.
 * @param {Array<{pid:string}>} processes
 * @returns {Record<string,string>}
 */
export function buildColorMap(processes) {
  const map = {};
  processes.forEach((p, i) => {
    map[p.pid] = PROCESS_COLORS[i % PROCESS_COLORS.length];
  });
  return map;
}

// ─── Statistical helpers ────────────────────────────────────

/**
 * Compute average waiting time and average turnaround time.
 * @param {Array<{wt:number, tat:number}>} results
 * @returns {{ avgWT: number, avgTAT: number }}
 */
export function computeAverages(results) {
  if (!results.length) return { avgWT: 0, avgTAT: 0 };
  const n = results.length;
  const sumWT  = results.reduce((s, r) => s + r.wt,  0);
  const sumTAT = results.reduce((s, r) => s + r.tat, 0);
  return {
    avgWT:  +(sumWT  / n).toFixed(2),
    avgTAT: +(sumTAT / n).toFixed(2),
  };
}

/**
 * Throughput = number of processes completed per unit of time.
 * Denominator = makespan (time from 0 to last completion).
 * @param {Array<{finish:number}>} results
 * @returns {number}
 */
export function computeThroughput(results) {
  if (!results.length) return 0;
  const makespan = Math.max(...results.map(r => r.finish));
  return makespan > 0 ? +(results.length / makespan).toFixed(3) : 0;
}

/**
 * CPU Utilization = (total busy time) / (total elapsed time) × 100
 * @param {Array<{pid:string, start:number, end:number}>} gantt
 * @returns {number} percentage 0-100
 */
export function computeCPUUtilization(gantt) {
  if (!gantt.length) return 0;
  const total = gantt[gantt.length - 1].end - (gantt[0]?.start ?? 0);
  if (total <= 0) return 0;
  const busy = gantt.filter(g => !g.isIdle).reduce((s, g) => s + (g.end - g.start), 0);
  return +((busy / total) * 100).toFixed(1);
}

// ─── Input Validation ───────────────────────────────────────

/**
 * Validate the process list and optional quantum.
 * Returns an error string if invalid, or null if valid.
 *
 * @param {Array} processes
 * @param {string} algo
 * @param {number} quantum
 * @returns {string|null}
 */
export function validateInputs(processes, algo, quantum) {
  if (!processes || processes.length === 0) {
    return 'Please add at least one process before running the simulation.';
  }

  for (const p of processes) {
    if (!p.pid || p.pid.trim() === '') {
      return 'All processes must have a Process ID.';
    }
    if (isNaN(p.at) || p.at < 0) {
      return `${p.pid}: Arrival Time must be a non-negative number.`;
    }
    if (isNaN(p.bt) || p.bt < 1) {
      return `${p.pid}: Burst Time must be ≥ 1.`;
    }
    if ((algo === 'Priority' || algo === 'Priority_Pre') && (isNaN(p.priority) || p.priority < 1)) {
      return `${p.pid}: Priority must be ≥ 1 (lower = higher priority).`;
    }
  }

  // Check duplicate PIDs
  const pids = processes.map(p => p.pid.trim());
  const unique = new Set(pids);
  if (unique.size !== pids.length) {
    return 'Each process must have a unique Process ID.';
  }

  if (algo === 'RR') {
    if (isNaN(quantum) || quantum < 1) {
      return 'Time Quantum must be ≥ 1.';
    }
    if (quantum > 1000) {
      return 'Time Quantum seems unreasonably large. Max is 1000.';
    }
  }

  return null;
}

// ─── Algorithm dispatcher ───────────────────────────────────

/**
 * Run the selected algorithm and return { gantt, results }.
 * @param {string} algo - Algorithm key
 * @param {string} subMode - 'preemptive' | 'nonpreemptive'
 * @param {Array}  processes
 * @param {number} quantum
 * @returns {{ gantt: Array, results: Array }}
 */
export function runAlgorithm(algo, subMode, processes, quantum) {
  switch (algo) {
    case 'FCFS':     return fcfs(processes);
    case 'SJF':      return subMode === 'preemptive' ? sjfPreemptive(processes) : sjfNonPreemptive(processes);
    case 'Priority': return subMode === 'preemptive' ? priorityPreemptive(processes) : priorityNonPreemptive(processes);
    case 'RR':       return roundRobin(processes, quantum);
    default:         return fcfs(processes);
  }
}

// ─── Random Data Generator ──────────────────────────────────

const SAMPLE_PIDS = ['P1','P2','P3','P4','P5','P6','P7','P8'];

/**
 * Generate a random process set.
 * @param {number} count - Number of processes (default 4–6)
 * @returns {Array<{pid:string, at:number, bt:number, priority:number}>}
 */
export function generateRandomProcesses(count) {
  const n = count ?? (Math.floor(Math.random() * 3) + 4); // 4–6
  return Array.from({ length: n }, (_, i) => ({
    pid:      SAMPLE_PIDS[i] ?? `P${i + 1}`,
    at:       Math.floor(Math.random() * 8),           // 0–7
    bt:       Math.floor(Math.random() * 9) + 1,       // 1–9
    priority: Math.floor(Math.random() * 5) + 1,       // 1–5
  }));
}

// ─── Export helpers ─────────────────────────────────────────

/**
 * Convert results array to CSV string.
 * @param {Array} results
 * @param {{ avgWT:number, avgTAT:number }} averages
 * @param {string} algoLabel
 * @returns {string}
 */
export function resultsToCSV(results, averages, algoLabel) {
  const header = 'PID,Arrival,Burst,Start,Finish,Turnaround,Waiting';
  const rows   = results.map(r =>
    `${r.pid},${r.at},${r.bt},${r.start},${r.finish},${r.tat},${r.wt}`
  );
  const footer = [
    `,,,,, Avg TAT,${averages.avgTAT}`,
    `,,,,, Avg WT,${averages.avgWT}`,
    `# Algorithm: ${algoLabel}`,
  ];
  return [header, ...rows, '', ...footer].join('\n');
}

/**
 * Trigger a browser download.
 * @param {string} filename
 * @param {string} content
 * @param {string} mimeType
 */
export function downloadFile(filename, content, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Format helpers ─────────────────────────────────────────

/** Friendly algorithm label */
export function algoLabel(algo, subMode) {
  if (algo === 'FCFS')     return 'FCFS';
  if (algo === 'RR')       return 'Round Robin';
  if (algo === 'SJF')      return subMode === 'preemptive' ? 'SRTF (SJF Preemptive)' : 'SJF Non-Preemptive';
  if (algo === 'Priority') return subMode === 'preemptive' ? 'Priority Preemptive'   : 'Priority Non-Preemptive';
  return algo;
}
