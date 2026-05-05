/**
 * Round Robin (RR)
 *
 * A preemptive, time-sharing algorithm. Each process is given a fixed
 * time slice (quantum). If it does not finish within the quantum, it is
 * moved to the back of the ready queue and the next process is scheduled.
 *
 * Key implementation details:
 *   - When a process's quantum expires, any newly arrived processes are
 *     enqueued BEFORE the preempted process re-enters the queue. This
 *     matches the standard textbook definition.
 *   - If the CPU is idle (queue empty), we jump directly to the next
 *     arriving process rather than tick-by-tick simulation.
 *   - Gantt chart shows each time slice as a separate segment (no merging),
 *     which is intentional for educational clarity.
 *
 * The choice of quantum dramatically affects performance:
 *   - Very small quantum → high context-switching overhead (approaches FCFS)
 *   - Very large quantum → degenerates to FCFS
 *   - Optimal quantum → typically slightly larger than average CPU burst
 */

/**
 * @param {Array<{pid:string, at:number, bt:number}>} processes
 * @param {number} quantum - Time quantum (must be ≥ 1)
 * @returns {{ gantt: Array, results: Array }}
 */
export function roundRobin(processes, quantum) {
  if (!processes.length) return { gantt: [], results: [] };
  if (quantum < 1) throw new Error('Quantum must be ≥ 1');

  // Deep-copy with per-process tracking state
  const ps = processes.map(p => ({
    ...p,
    remaining:  p.bt,
    startTime:  -1,   // first time it ever runs
    finishTime: 0,
  }));

  // Sort initially by arrival time for predictable first enqueue
  const arrival = [...ps].sort((a, b) => a.at - b.at || a.pid.localeCompare(b.pid));

  const gantt      = [];
  const queue      = [];   // ready queue — holds references to ps entries
  const enqueued   = new Set(); // track which PIDs are currently in queue
  let time         = 0;
  let completed    = 0;

  /**
   * Enqueue all processes that have arrived by `t` and are not
   * already in the ready queue or completed.
   */
  const enqueueArrivals = (t) => {
    for (const p of arrival) {
      if (p.at <= t && p.remaining > 0 && !enqueued.has(p.pid)) {
        queue.push(p);
        enqueued.add(p.pid);
      }
    }
  };

  // Seed initial queue
  enqueueArrivals(time);

  // If nothing arrived at 0, jump to first arrival
  if (!queue.length) {
    const first = arrival.find(p => p.remaining > 0);
    if (!first) return { gantt: [], results: [] };
    gantt.push({ pid: 'IDLE', start: time, end: first.at, isIdle: true });
    time = first.at;
    enqueueArrivals(time);
  }

  while (completed < ps.length) {
    if (!queue.length) {
      // CPU went idle — find the soonest-arriving remaining process
      const next = arrival
        .filter(p => p.remaining > 0 && p.at > time)
        .sort((a, b) => a.at - b.at)[0];

      if (!next) break;
      gantt.push({ pid: 'IDLE', start: time, end: next.at, isIdle: true });
      time = next.at;
      enqueueArrivals(time);
      continue;
    }

    const cur     = queue.shift();
    enqueued.delete(cur.pid);

    if (cur.startTime === -1) cur.startTime = time;

    // How long does this slice run?
    const runTime  = Math.min(quantum, cur.remaining);
    const sliceEnd = time + runTime;

    gantt.push({ pid: cur.pid, start: time, end: sliceEnd, isIdle: false });

    cur.remaining -= runTime;
    time = sliceEnd;

    // Enqueue any processes that arrived during this slice BEFORE re-adding cur
    enqueueArrivals(time);

    if (cur.remaining <= 0) {
      // Process finished
      cur.finishTime = time;
      completed++;
    } else {
      // Process not done — goes back to end of queue
      queue.push(cur);
      enqueued.add(cur.pid);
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
