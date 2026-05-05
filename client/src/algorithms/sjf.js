/**
 * SJF — Shortest Job First
 *
 * Two variants:
 *
 * NON-PREEMPTIVE (Classic SJF):
 *   At each scheduling decision point (CPU becomes free OR new process arrives
 *   while CPU is idle), pick the ready process with the smallest burst time.
 *   Once a process starts, it runs to completion.
 *
 * PREEMPTIVE (SRTF — Shortest Remaining Time First):
 *   At every clock tick where a new process arrives, compare its remaining
 *   time against the currently running process. Preempt if the new process
 *   has a shorter remaining burst. This achieves the minimum possible average
 *   waiting time for a given set of processes.
 *
 * Time Complexity: O(n²) for SRTF (event-driven simplification)
 */

// ─────────────────────────────────────────────────────────────
// SJF Non-Preemptive
// ─────────────────────────────────────────────────────────────

/**
 * @param {Array<{pid:string, at:number, bt:number}>} processes
 * @returns {{ gantt: Array, results: Array }}
 */
export function sjfNonPreemptive(processes) {
  if (!processes.length) return { gantt: [], results: [] };

  const ps        = processes.map(p => ({ ...p, done: false }));
  const gantt     = [];
  const results   = [];
  let time        = 0;
  let completed   = 0;
  const n         = ps.length;

  while (completed < n) {
    // All processes that have arrived and are not yet completed
    const ready = ps.filter(p => !p.done && p.at <= time);

    if (!ready.length) {
      // CPU is idle — jump to next process arrival
      const next = ps
        .filter(p => !p.done)
        .sort((a, b) => a.at - b.at)[0];

      gantt.push({ pid: 'IDLE', start: time, end: next.at, isIdle: true });
      time = next.at;
      continue;
    }

    // Pick process with shortest burst; break ties by arrival, then PID
    ready.sort((a, b) => a.bt - b.bt || a.at - b.at || a.pid.localeCompare(b.pid));
    const p      = ready[0];
    const start  = time;
    const finish = time + p.bt;

    gantt.push({ pid: p.pid, start, end: finish, isIdle: false });
    results.push({ pid: p.pid, at: p.at, bt: p.bt, start, finish, tat: finish - p.at, wt: start - p.at });

    p.done  = true;
    time    = finish;
    completed++;
  }

  return { gantt, results };
}

// ─────────────────────────────────────────────────────────────
// SJF Preemptive (SRTF)
// ─────────────────────────────────────────────────────────────

/**
 * Event-driven SRTF: We only step time to the next meaningful event
 * (process arrival or completion), not tick-by-tick.
 *
 * @param {Array<{pid:string, at:number, bt:number}>} processes
 * @returns {{ gantt: Array, results: Array }}
 */
export function sjfPreemptive(processes) {
  if (!processes.length) return { gantt: [], results: [] };

  const ps = processes.map(p => ({
    ...p,
    remaining: p.bt,
    startTime:  -1,    // first time the process actually runs
    finishTime: 0,
  }));

  const gantt   = [];
  let time      = 0;
  let completed = 0;
  const n       = ps.length;

  while (completed < n) {
    const ready = ps.filter(p => p.at <= time && p.remaining > 0);

    if (!ready.length) {
      // CPU idle — jump to next arrival
      const next = ps
        .filter(p => p.remaining > 0)
        .sort((a, b) => a.at - b.at)[0];

      const idleEnd = next.at;
      if (gantt.length && gantt[gantt.length - 1].isIdle) {
        gantt[gantt.length - 1].end = idleEnd;
      } else {
        gantt.push({ pid: 'IDLE', start: time, end: idleEnd, isIdle: true });
      }
      time = idleEnd;
      continue;
    }

    // Pick shortest remaining; break ties by arrival, then PID
    ready.sort((a, b) => a.remaining - b.remaining || a.at - b.at || a.pid.localeCompare(b.pid));
    const cur = ready[0];

    if (cur.startTime === -1) cur.startTime = time;

    // Find the next event: arrival of a not-yet-arrived process
    const futureArrivals = ps
      .filter(p => p.remaining > 0 && p.at > time)
      .map(p => p.at);

    // Next event is the earlier of: current process finishing OR next arrival
    const nextArrival = futureArrivals.length ? Math.min(...futureArrivals) : Infinity;
    const nextEvent   = Math.min(time + cur.remaining, nextArrival);
    const runFor      = nextEvent - time;

    // Merge adjacent Gantt segments for same process
    if (gantt.length && gantt[gantt.length - 1].pid === cur.pid && !gantt[gantt.length - 1].isIdle) {
      gantt[gantt.length - 1].end = nextEvent;
    } else {
      gantt.push({ pid: cur.pid, start: time, end: nextEvent, isIdle: false });
    }

    cur.remaining -= runFor;
    time = nextEvent;

    if (cur.remaining <= 0) {
      cur.finishTime = time;
      completed++;
    }
  }

  const results = ps.map(p => ({
    pid:    p.pid,
    at:     p.at,
    bt:     p.bt,
    start:  p.startTime,
    finish: p.finishTime,
    tat:    p.finishTime - p.at,
    wt:     p.finishTime - p.at - p.bt,
  }));

  return { gantt, results };
}
