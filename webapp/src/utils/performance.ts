/**
 * Performance monitoring utility
 */

const performanceMarks: Record<string, number> = {};

export function markStart(label: string) {
  const timestamp = performance.now();
  performanceMarks[label] = timestamp;
  console.log(`🟢 [PERF START] ${label} - ${timestamp.toFixed(2)}ms`);
}

export function markEnd(label: string) {
  const timestamp = performance.now();
  const startTime = performanceMarks[label];

  if (startTime) {
    const duration = timestamp - startTime;
    console.log(`🔴 [PERF END] ${label} - Duration: ${duration.toFixed(2)}ms`);
    delete performanceMarks[label];
  } else {
    console.log(`⚠️ [PERF] No start mark found for: ${label}`);
  }
}

export function logPerformance(label: string, fn: () => void) {
  markStart(label);
  fn();
  markEnd(label);
}
