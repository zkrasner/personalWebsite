// Google Analytics 4 events, and a per-browser opt-out (?notrack / ?track).

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

type Params = Record<string, string | number | boolean>;

/** Send a GA4 event. A no-op where GA isn't loaded (dev, blocked, or opted out). */
export function track(name: string, params?: Params) {
  window.gtag?.("event", name, params);
}

export const NOTRACK_KEY = "zk.notrack";

/**
 * Inline script for before `gtag('config')`. Visiting with `?notrack` turns analytics off in
 * that browser (remembered in localStorage) via Google's `ga-disable-<ID>` switch; `?track`
 * turns it back on.
 */
export function optOutScript(gaId: string) {
  const key = JSON.stringify(NOTRACK_KEY);
  const flag = JSON.stringify(`ga-disable-${gaId}`);
  return `try{var q=new URLSearchParams(location.search);if(q.has("notrack"))localStorage.setItem(${key},"1");if(q.has("track"))localStorage.removeItem(${key});if(localStorage.getItem(${key})){window[${flag}]=true;console.info("Analytics is off in this browser. Visit with ?track to turn it back on.")}}catch(e){}`;
}

/** Road trip progress points (percent) worth an event, once each per visit. */
export const PROGRESS_MILESTONES = [25, 50, 75, 100];

/** The milestones `progress` (0 to 1) has reached that aren't in `sent` yet; adds them to it. */
export function newMilestones(progress: number, sent: Set<number>) {
  const hit = PROGRESS_MILESTONES.filter(
    (m) => !sent.has(m) && progress * 100 >= m - 0.5,
  );
  hit.forEach((m) => sent.add(m));
  return hit;
}
