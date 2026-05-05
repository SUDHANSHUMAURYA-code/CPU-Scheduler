/**
 * Priority Scheduling
 *
 * Convention: Lower priority number = Higher priority (e.g., 1 > 2 > 3)
 *
 * NON-PREEMPTIVE:
 *   At each scheduling decision, pick the highest-priority (lowest number)
 *   ready process. Run to completion. Ties broken by arrival time, then PID.
 *
 * PREEMPTIVE:
 *   At every event (new arrival or completion), reassess the ready queue.
 *   If an arriving process has strictly higher priority than the running one,
 *   preempt the running process and switch to the new one.
 *
 * Risk: Starvation — a stream of high-priority processes can starve low-
 * priority ones indefinitely. (Aging would mitigate this in production.)
 */

// ─────────────────────────────────────────────────────────────
// Priority Non-Preemptive
// ─────────────────────────────────────────────────────────────

/**
 * @param {Array<{pid:string, at:number, bt:number, priority:number}>} processes
 * @returns {{ gantt: Array, results: Array }}
 */
export function priorityNonPreemptive(processes) {
  if (!processes.length) return { gantt: [], results: [] };

  const ps      = processes.map(p => ({ ...p, done: false }));
  const gantt   = [];
  const results = [];
  let time      = 0;
  let completed = 0;
  const n       = ps.length;

  while (completed < n) {
    const ready = ps.filter(p => !p.done && p.at <= time);

    if (!ready.length) {
      const next = ps
        .filter(p => !p.done)
        .sort((a, b) => a.at - b.at)[0];

      gantt.push({ pid: 'IDLE', start: time, end: next.at, isIdle: true });
      time = next.at;
      continue;
    }

    // Sort by priority ASC, then arrival ASC, then PID for determinism
    ready.sort(
      (a, b) => a.priority - b.priority || a.at - b.at || a.pid.localeCompare(b.pid)
    );

    const p      = ready[0];
    const start  = time;
    const finish = time + p.bt;

    gantt.push({ pid: p.pid, start, end: finish, isIdle: false });
    results.push({ pid: p.pid, at: p.at, bt: p.bt, start, finish, tat: finish - p.at, wt: start - p.at });

    p.done = true;
    time   = finish;
    completed++;
  }

  return { gantt, results };
}

// ─────────────────────────────────────────────────────────────
// Priority Preemptive
// ─────────────────────────────────────────────────────────────

/**
 * Event-driven: only processes events (arrivals & completions).
 * At each event, run the highest-priority ready process until the next
 * event. If a new higher-priority process arrives, switch immediately.
 *
 * @param {Array<{pid:string, at:number, bt:number, priority:number}>} processes
 * @returns {{ gantt: Array, results: Array }}
 */
export function priorityPreemptive(processes) {
  if (!processes.length) return { gantt: [], results: [] };

  const ps = processes.map(p => ({
    ...p,
    remaining:  p.bt,
    startTime:  -1,
    finishTime: 0,
  }));

  const gantt   = [];
  let time      = 0;
  let completed = 0;
  const n       = ps.length;

  while (completed < n) {
    const ready = ps.filter(p => p.at <= time && p.remaining > 0);

    if (!ready.length) {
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

    // Highest priority = lowest number
    ready.sort(
      (a, b) => a.priority - b.priority || a.at - b.at || a.pid.localeCompare(b.pid)
    );
    const cur = ready[0];

    if (cur.startTime === -1) cur.startTime = time;

    // Next preemption point: when a higher-priority process arrives
    const higherArrival = ps
      .filter(p => p.remaining > 0 && p.at > time && p.priority < cur.priority)
      .map(p => p.at);

    const nextArrival = higherArrival.length ? Math.min(...higherArrival) : Infinity;
    const nextEvent   = Math.min(time + cur.remaining, nextArrival);
    const runFor      = nextEvent - time;

    // Merge adjacent segments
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
