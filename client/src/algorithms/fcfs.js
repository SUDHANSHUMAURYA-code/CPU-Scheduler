/**
 * FCFS — First Come First Serve (Non-Preemptive)
 *
 * Strategy:
 *   Sort all processes by arrival time. If two processes arrive at the same
 *   time, break ties by PID. Run each process to full completion before
 *   scheduling the next. Insert IDLE segments when CPU is free.
 *
 * Time Complexity: O(n log n)
 * Properties: Non-preemptive, simple, fair in arrival order.
 * Drawback: Convoy effect — short processes may wait behind long ones.
 */

/**
 * @param {Array<{pid:string, at:number, bt:number, priority:number}>} processes
 * @returns {{ gantt: Array, results: Array }}
 */
export function fcfs(processes) {
  if (!processes.length) return { gantt: [], results: [] };

  // Sort by arrival time, then by PID for determinism
  const sorted = [...processes].sort((a, b) => a.at - b.at || a.pid.localeCompare(b.pid));

  const gantt   = []; // { pid, start, end, isIdle }
  const results = []; // { pid, at, bt, start, finish, tat, wt }
  let time = 0;

  for (const p of sorted) {
    // CPU was idle — insert idle segment
    if (time < p.at) {
      gantt.push({ pid: 'IDLE', start: time, end: p.at, isIdle: true });
      time = p.at;
    }

    const start  = time;
    const finish = time + p.bt;

    gantt.push({ pid: p.pid, start, end: finish, isIdle: false });

    results.push({
      pid:    p.pid,
      at:     p.at,
      bt:     p.bt,
      start,
      finish,
      tat:    finish - p.at,          // Turnaround = finish − arrival
      wt:     start  - p.at,          // Waiting    = start  − arrival
    });

    time = finish;
  }

  return { gantt, results };
}
