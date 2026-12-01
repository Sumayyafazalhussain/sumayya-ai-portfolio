/**
 * Coordinates the preloader with the hero entrance.
 * The preloader calls `markIntroDone()` as its curtain opens; the hero waits on `onIntro()`.
 */

let done = false;
const listeners = new Set<() => void>();

export function markIntroDone() {
  if (done) return;
  done = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
}

export function onIntro(fn: () => void): () => void {
  if (done) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function isIntroDone() {
  return done;
}
