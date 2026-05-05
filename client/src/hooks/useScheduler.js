/**
 * useScheduler — Central state management hook for the simulator.
 * Keeps all simulation state and exposes clean actions to components.
 */

import { useState, useCallback, useRef } from 'react';
import {
  generateRandomProcesses,
  validateInputs,
  runAlgorithm,
  buildColorMap,
  computeAverages,
  computeThroughput,
  computeCPUUtilization,
  resultsToCSV,
  downloadFile,
  algoLabel,
} from '../utils/helpers.js';
import { fcfs }                                      from '../algorithms/fcfs.js';
import { sjfNonPreemptive, sjfPreemptive }           from '../algorithms/sjf.js';
import { priorityNonPreemptive, priorityPreemptive } from '../algorithms/priority.js';
import { roundRobin }                                from '../algorithms/roundRobin.js';

// ── Blank row factory ──────────────────────────────────────
const createRow = (index) => ({
  pid:      `P${index}`,
  at:       '',
  bt:       '',
  priority: '1',
  _id:      Math.random().toString(36).slice(2), // unique key for React
});

const INITIAL_ROWS = [createRow(1), createRow(2), createRow(3)];

export function useScheduler() {
  // ── Input state ──────────────────────────────────────────
  const [processes,  setProcesses]  = useState(INITIAL_ROWS);
  const [algo,       setAlgo]       = useState('FCFS');
  const [subMode,    setSubMode]    = useState('nonpreemptive');
  const [quantum,    setQuantum]    = useState(2);

  // ── Output state ─────────────────────────────────────────
  const [gantt,      setGantt]      = useState([]);
  const [results,    setResults]    = useState([]);
  const [colorMap,   setColorMap]   = useState({});
  const [metrics,    setMetrics]    = useState(null);
  const [error,      setError]      = useState('');
  const [hasRun,     setHasRun]     = useState(false);
  const [isRunning,  setIsRunning]  = useState(false);

  // ── Compare state ─────────────────────────────────────────
  const [compareData, setCompareData] = useState([]);

  // ── PID counter ref (survives re-renders) ─────────────────
  const pidCounter = useRef(INITIAL_ROWS.length + 1);

  // ─────────────────────────────────────────────────────────
  // Process CRUD
  // ─────────────────────────────────────────────────────────

  const addProcess = useCallback(() => {
    const idx = pidCounter.current++;
    setProcesses(prev => [...prev, createRow(idx)]);
  }, []);

  const removeProcess = useCallback((id) => {
    setProcesses(prev => prev.filter(p => p._id !== id));
  }, []);

  const updateProcess = useCallback((id, field, value) => {
    setProcesses(prev =>
      prev.map(p => p._id === id ? { ...p, [field]: value } : p)
    );
  }, []);

  const reset = useCallback(() => {
    pidCounter.current = INITIAL_ROWS.length + 1;
    setProcesses(INITIAL_ROWS.map((r, i) => ({ ...r, _id: Math.random().toString(36).slice(2) })));
    setGantt([]);
    setResults([]);
    setColorMap({});
    setMetrics(null);
    setError('');
    setHasRun(false);
    setCompareData([]);
  }, []);

  const generateRandom = useCallback(() => {
    const rand = generateRandomProcesses();
    pidCounter.current = rand.length + 1;
    setProcesses(rand.map(p => ({ ...p, _id: Math.random().toString(36).slice(2) })));
    setError('');
    setHasRun(false);
    setGantt([]);
    setResults([]);
    setMetrics(null);
    setCompareData([]);
  }, []);

  // ─────────────────────────────────────────────────────────
  // Normalize & parse process list
  // ─────────────────────────────────────────────────────────
  const parsedProcesses = useCallback(() => {
    return processes.map(p => ({
      ...p,
      at:       Number(p.at)       || 0,
      bt:       Number(p.bt)       || 0,
      priority: Number(p.priority) || 1,
    }));
  }, [processes]);

  // ─────────────────────────────────────────────────────────
  // Run Simulation
  // ─────────────────────────────────────────────────────────
  const run = useCallback(() => {
    setError('');
    const procs = parsedProcesses();
    const validErr = validateInputs(procs, algo, quantum);
    if (validErr) { setError(validErr); return; }

    setIsRunning(true);
    // Use a tiny timeout so the button state visually updates before heavy compute
    setTimeout(() => {
      try {
        const { gantt: g, results: r } = runAlgorithm(algo, subMode, procs, quantum);
        const cm = buildColorMap(procs);
        const avgs = computeAverages(r);
        const m = {
          ...avgs,
          throughput: computeThroughput(r),
          cpuUtil:    computeCPUUtilization(g),
          maxWT:      Math.max(...r.map(x => x.wt), 0),
          maxTAT:     Math.max(...r.map(x => x.tat), 0),
          label:      algoLabel(algo, subMode),
        };
        setGantt(g);
        setResults(r);
        setColorMap(cm);
        setMetrics(m);
        setHasRun(true);
      } catch (e) {
        setError(`Simulation error: ${e.message}`);
      } finally {
        setIsRunning(false);
      }
    }, 40);
  }, [parsedProcesses, algo, subMode, quantum]);

  // ─────────────────────────────────────────────────────────
  // Compare All Algorithms
  // ─────────────────────────────────────────────────────────
  const runCompare = useCallback(() => {
    setError('');
    const procs = parsedProcesses();
    if (!procs.length || procs.some(p => p.bt < 1)) {
      setError('Add valid processes before comparing.'); return;
    }

    const q = quantum;
    const algorithms = [
      { key: 'fcfs',     label: 'FCFS',                  fn: () => fcfs(procs) },
      { key: 'sjf_np',   label: 'SJF (Non-Pre)',          fn: () => sjfNonPreemptive(procs) },
      { key: 'sjf_p',    label: 'SRTF (SJF Pre)',         fn: () => sjfPreemptive(procs) },
      { key: 'pri_np',   label: 'Priority (Non-Pre)',      fn: () => priorityNonPreemptive(procs) },
      { key: 'pri_p',    label: 'Priority (Pre)',          fn: () => priorityPreemptive(procs) },
      { key: 'rr',       label: `Round Robin (Q=${q})`,   fn: () => roundRobin(procs, q) },
    ];

    const data = algorithms.map((a, i) => {
      const { gantt: g, results: r } = a.fn();
      const avgs = computeAverages(r);
      return {
        ...a,
        ...avgs,
        throughput: computeThroughput(r),
        cpuUtil:    computeCPUUtilization(g),
        color: ['#3b82f6','#8b5cf6','#06b6d4','#10b981','#f59e0b','#f43f5e'][i],
      };
    });

    setCompareData(data);
  }, [parsedProcesses, quantum]);

  // ─────────────────────────────────────────────────────────
  // Export
  // ─────────────────────────────────────────────────────────
  const exportCSV = useCallback(() => {
    if (!results.length) { setError('Run the simulation first.'); return; }
    const avgs = computeAverages(results);
    const csv  = resultsToCSV(results, avgs, algoLabel(algo, subMode));
    downloadFile('cpu_scheduler_results.csv', csv, 'text/csv');
  }, [results, algo, subMode]);

  const exportJSON = useCallback(() => {
    if (!results.length) { setError('Run the simulation first.'); return; }
    const payload = {
      algorithm: algoLabel(algo, subMode),
      quantum: algo === 'RR' ? quantum : undefined,
      metrics,
      results,
      gantt,
    };
    downloadFile('cpu_scheduler_results.json', JSON.stringify(payload, null, 2), 'application/json');
  }, [results, gantt, metrics, algo, subMode, quantum]);

  return {
    // State
    processes, algo, subMode, quantum,
    gantt, results, colorMap, metrics,
    error, hasRun, isRunning, compareData,
    // Actions
    setAlgo, setSubMode, setQuantum,
    addProcess, removeProcess, updateProcess,
    reset, generateRandom, run, runCompare,
    exportCSV, exportJSON,
  };
}
