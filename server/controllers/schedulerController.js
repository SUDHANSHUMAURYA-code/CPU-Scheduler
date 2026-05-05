/**
 * schedulerController.js — Business logic for the scheduling API.
 * All algorithms are re-implemented server-side (mirrors client logic)
 * so the API can be used independently (e.g., from other clients/scripts).
 */

// ── FCFS ─────────────────────────────────────────────────────
function fcfs(processes) {
  const sorted = [...processes].sort((a, b) => a.at - b.at || a.pid.localeCompare(b.pid));
  const gantt = [], results = [];
  let time = 0;
  for (const p of sorted) {
    if (time < p.at) { gantt.push({ pid: 'IDLE', start: time, end: p.at, isIdle: true }); time = p.at; }
    const start = time, finish = time + p.bt;
    gantt.push({ pid: p.pid, start, end: finish, isIdle: false });
    results.push({ pid: p.pid, at: p.at, bt: p.bt, start, finish, tat: finish - p.at, wt: start - p.at });
    time = finish;
  }
  return { gantt, results };
}

// ── SJF Non-Preemptive ───────────────────────────────────────
function sjfNP(processes) {
  const ps = processes.map(p => ({ ...p, done: false }));
  const gantt = [], results = [];
  let time = 0, completed = 0;
  while (completed < ps.length) {
    const ready = ps.filter(p => !p.done && p.at <= time);
    if (!ready.length) {
      const next = ps.filter(p => !p.done).sort((a,b) => a.at - b.at)[0];
      gantt.push({ pid: 'IDLE', start: time, end: next.at, isIdle: true }); time = next.at; continue;
    }
    ready.sort((a,b) => a.bt - b.bt || a.at - b.at);
    const p = ready[0], start = time, finish = time + p.bt;
    gantt.push({ pid: p.pid, start, end: finish, isIdle: false });
    results.push({ pid: p.pid, at: p.at, bt: p.bt, start, finish, tat: finish - p.at, wt: start - p.at });
    p.done = true; time = finish; completed++;
  }
  return { gantt, results };
}

// ── SJF Preemptive (SRTF) ────────────────────────────────────
function sjfP(processes) {
  const ps = processes.map(p => ({ ...p, remaining: p.bt, startTime: -1, finishTime: 0 }));
  const gantt = [];
  let time = 0, completed = 0;
  while (completed < ps.length) {
    const ready = ps.filter(p => p.at <= time && p.remaining > 0);
    if (!ready.length) {
      const next = ps.filter(p => p.remaining > 0).sort((a,b) => a.at - b.at)[0];
      if (gantt.length && gantt[gantt.length-1].isIdle) gantt[gantt.length-1].end = next.at;
      else gantt.push({ pid: 'IDLE', start: time, end: next.at, isIdle: true });
      time = next.at; continue;
    }
    ready.sort((a,b) => a.remaining - b.remaining || a.at - b.at);
    const cur = ready[0];
    if (cur.startTime === -1) cur.startTime = time;
    const futureArrivals = ps.filter(p => p.remaining > 0 && p.at > time).map(p => p.at);
    const nextEvt = Math.min(time + cur.remaining, futureArrivals.length ? Math.min(...futureArrivals) : Infinity);
    if (gantt.length && gantt[gantt.length-1].pid === cur.pid && !gantt[gantt.length-1].isIdle)
      gantt[gantt.length-1].end = nextEvt;
    else gantt.push({ pid: cur.pid, start: time, end: nextEvt, isIdle: false });
    cur.remaining -= (nextEvt - time);
    time = nextEvt;
    if (cur.remaining <= 0) { cur.finishTime = time; completed++; }
  }
  const results = ps.map(p => ({ pid: p.pid, at: p.at, bt: p.bt, start: p.startTime, finish: p.finishTime, tat: p.finishTime - p.at, wt: p.finishTime - p.at - p.bt }));
  return { gantt, results };
}

// ── Priority Non-Preemptive ───────────────────────────────────
function priorityNP(processes) {
  const ps = processes.map(p => ({ ...p, done: false }));
  const gantt = [], results = [];
  let time = 0, completed = 0;
  while (completed < ps.length) {
    const ready = ps.filter(p => !p.done && p.at <= time);
    if (!ready.length) {
      const next = ps.filter(p => !p.done).sort((a,b) => a.at - b.at)[0];
      gantt.push({ pid: 'IDLE', start: time, end: next.at, isIdle: true }); time = next.at; continue;
    }
    ready.sort((a,b) => a.priority - b.priority || a.at - b.at);
    const p = ready[0], start = time, finish = time + p.bt;
    gantt.push({ pid: p.pid, start, end: finish, isIdle: false });
    results.push({ pid: p.pid, at: p.at, bt: p.bt, start, finish, tat: finish - p.at, wt: start - p.at });
    p.done = true; time = finish; completed++;
  }
  return { gantt, results };
}

// ── Priority Preemptive ───────────────────────────────────────
function priorityP(processes) {
  const ps = processes.map(p => ({ ...p, remaining: p.bt, startTime: -1, finishTime: 0 }));
  const gantt = [];
  let time = 0, completed = 0;
  while (completed < ps.length) {
    const ready = ps.filter(p => p.at <= time && p.remaining > 0);
    if (!ready.length) {
      const next = ps.filter(p => p.remaining > 0).sort((a,b) => a.at - b.at)[0];
      if (gantt.length && gantt[gantt.length-1].isIdle) gantt[gantt.length-1].end = next.at;
      else gantt.push({ pid: 'IDLE', start: time, end: next.at, isIdle: true });
      time = next.at; continue;
    }
    ready.sort((a,b) => a.priority - b.priority || a.at - b.at);
    const cur = ready[0];
    if (cur.startTime === -1) cur.startTime = time;
    const higherArrivals = ps.filter(p => p.remaining > 0 && p.at > time && p.priority < cur.priority).map(p => p.at);
    const nextEvt = Math.min(time + cur.remaining, higherArrivals.length ? Math.min(...higherArrivals) : Infinity);
    if (gantt.length && gantt[gantt.length-1].pid === cur.pid && !gantt[gantt.length-1].isIdle)
      gantt[gantt.length-1].end = nextEvt;
    else gantt.push({ pid: cur.pid, start: time, end: nextEvt, isIdle: false });
    cur.remaining -= (nextEvt - time);
    time = nextEvt;
    if (cur.remaining <= 0) { cur.finishTime = time; completed++; }
  }
  const results = ps.map(p => ({ pid: p.pid, at: p.at, bt: p.bt, start: p.startTime, finish: p.finishTime, tat: p.finishTime - p.at, wt: p.finishTime - p.at - p.bt }));
  return { gantt, results };
}

// ── Round Robin ───────────────────────────────────────────────
function rr(processes, quantum) {
  const ps = processes.map(p => ({ ...p, remaining: p.bt, startTime: -1, finishTime: 0 }));
  const arrival = [...ps].sort((a,b) => a.at - b.at);
  const gantt = [], queue = [];
  const enqueued = new Set();
  let time = 0, completed = 0;
  const enqueueArrivals = (t) => {
    for (const p of arrival) {
      if (p.at <= t && p.remaining > 0 && !enqueued.has(p.pid)) { queue.push(p); enqueued.add(p.pid); }
    }
  };
  enqueueArrivals(0);
  if (!queue.length) {
    const first = arrival.find(p => p.remaining > 0);
    if (!first) return { gantt: [], results: [] };
    gantt.push({ pid: 'IDLE', start: time, end: first.at, isIdle: true });
    time = first.at; enqueueArrivals(time);
  }
  while (completed < ps.length) {
    if (!queue.length) {
      const next = arrival.filter(p => p.remaining > 0 && p.at > time).sort((a,b) => a.at - b.at)[0];
      if (!next) break;
      gantt.push({ pid: 'IDLE', start: time, end: next.at, isIdle: true });
      time = next.at; enqueueArrivals(time); continue;
    }
    const cur = queue.shift(); enqueued.delete(cur.pid);
    if (cur.startTime === -1) cur.startTime = time;
    const runTime = Math.min(quantum, cur.remaining);
    const sliceEnd = time + runTime;
    gantt.push({ pid: cur.pid, start: time, end: sliceEnd, isIdle: false });
    cur.remaining -= runTime; time = sliceEnd;
    enqueueArrivals(time);
    if (cur.remaining <= 0) { cur.finishTime = time; completed++; }
    else { queue.push(cur); enqueued.add(cur.pid); }
  }
  const results = ps.map(p => ({ pid: p.pid, at: p.at, bt: p.bt, start: p.startTime, finish: p.finishTime, tat: p.finishTime - p.at, wt: p.finishTime - p.at - p.bt }));
  return { gantt, results };
}

// ── Stats helpers ─────────────────────────────────────────────
function stats(results, gantt) {
  if (!results.length) return { avgWT: 0, avgTAT: 0, throughput: 0, cpuUtil: 0 };
  const n      = results.length;
  const avgWT  = +(results.reduce((s,r) => s+r.wt,  0) / n).toFixed(2);
  const avgTAT = +(results.reduce((s,r) => s+r.tat, 0) / n).toFixed(2);
  const makespan   = Math.max(...results.map(r => r.finish));
  const throughput = +(n / makespan).toFixed(3);
  const total  = gantt[gantt.length-1].end - gantt[0].start;
  const busy   = gantt.filter(g => !g.isIdle).reduce((s,g) => s + g.end - g.start, 0);
  const cpuUtil = total > 0 ? +((busy/total)*100).toFixed(1) : 100;
  return { avgWT, avgTAT, throughput, cpuUtil };
}

// ── Validation ────────────────────────────────────────────────
function validateBody(body) {
  const { algo, subMode = 'nonpreemptive', processes, quantum = 2 } = body;
  if (!Array.isArray(processes) || processes.length === 0)
    return 'processes must be a non-empty array';
  for (const p of processes) {
    if (!p.pid)         return `Process missing pid`;
    if (p.at  < 0)      return `${p.pid}: at must be >= 0`;
    if (p.bt  < 1)      return `${p.pid}: bt must be >= 1`;
  }
  if (algo === 'RR' && (isNaN(quantum) || quantum < 1))
    return 'quantum must be >= 1 for Round Robin';
  return null;
}

// ── Controller: single simulation ────────────────────────────
export function runSimulation(req, res) {
  const { algo = 'FCFS', subMode = 'nonpreemptive', processes, quantum = 2 } = req.body;
  const err = validateBody(req.body);
  if (err) return res.status(400).json({ error: err });

  let result;
  if      (algo === 'FCFS')     result = fcfs(processes);
  else if (algo === 'SJF')      result = subMode === 'preemptive' ? sjfP(processes) : sjfNP(processes);
  else if (algo === 'Priority') result = subMode === 'preemptive' ? priorityP(processes) : priorityNP(processes);
  else if (algo === 'RR')       result = rr(processes, quantum);
  else return res.status(400).json({ error: `Unknown algorithm: ${algo}` });

  res.json({ ...result, metrics: stats(result.results, result.gantt) });
}

// ── Controller: compare all ───────────────────────────────────
export function runAllSimulations(req, res) {
  const { processes, quantum = 2 } = req.body;
  if (!Array.isArray(processes) || !processes.length)
    return res.status(400).json({ error: 'processes required' });

  const algos = [
    { key: 'fcfs',   label: 'FCFS',               fn: () => fcfs(processes) },
    { key: 'sjf_np', label: 'SJF Non-Preemptive',  fn: () => sjfNP(processes) },
    { key: 'sjf_p',  label: 'SRTF (SJF Pre)',       fn: () => sjfP(processes) },
    { key: 'pri_np', label: 'Priority Non-Pre',      fn: () => priorityNP(processes) },
    { key: 'pri_p',  label: 'Priority Preemptive',   fn: () => priorityP(processes) },
    { key: 'rr',     label: `Round Robin Q=${quantum}`, fn: () => rr(processes, quantum) },
  ];

  const results = algos.map(a => {
    const { gantt, results: r } = a.fn();
    return { key: a.key, label: a.label, ...stats(r, gantt) };
  });

  res.json({ results });
}
