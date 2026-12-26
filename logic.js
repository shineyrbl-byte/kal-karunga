export const MINUTES = 5, MAX = 100;
export const fresh = () => ({ size: 30, tasks: [], next: 1, excuses: [], done: 0, minutes: 0 });
const clean = (x, n) => String(x ?? '').trim().slice(0, n);
export function add(s, title, step) {
  const t = clean(title, 100), p = clean(step, 100); if (!t) throw new Error('What are you avoiding?'); if (!p) throw new Error('Name one tiny first step.');
  return { ...s, next: s.next + 1, tasks: [...s.tasks, { id: s.next, title: t, step: p, late: 0 }] };
}
export const stuck = (t) => t.late >= 3; // postponed three times: the step is too big
export function postpone(s, id, why) {
  const w = clean(why, 140), t = s.tasks.find((x) => x.id === id); if (!w) throw new Error('Kal is hungry. Feed him a real excuse.'); if (!t) return s;
  const again = s.excuses.some((e) => e.toLowerCase() === w.toLowerCase());
  return { ...s, size: Math.min(MAX, s.size + (again ? 14 : 9)), excuses: [...s.excuses, w].slice(-200), tasks: s.tasks.map((x) => (x.id === id ? { ...x, late: x.late + 1 } : x)) };
}
export const shrink = (s, id, step) => { const p = clean(step, 100); if (!p) throw new Error('Make it even smaller.'); return { ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, step: p, late: 0 } : t)) }; };
export const worked = (s, minutes) => ({ ...s, minutes: s.minutes + minutes, size: Math.max(0, s.size - minutes * 2) });
export const finish = (s, id) => (s.tasks.some((t) => t.id === id) ? { ...s, done: s.done + 1, size: Math.max(0, s.size - 12), tasks: s.tasks.filter((t) => t.id !== id) } : s);
export function favourite(s) { const n = {}; for (const e of s.excuses) { const k = e.toLowerCase(); (n[k] ??= { text: e, times: 0 }).times++; } const best = Object.values(n).sort((a, b) => b.times - a.times)[0]; return best?.times > 1 ? best : null; }
export const mood = (size) => (size === 0 ? 'gone' : size < 25 ? 'tiny' : size < 55 ? 'smug' : size < 85 ? 'huge' : 'monster');
