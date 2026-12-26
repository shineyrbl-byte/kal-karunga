import * as L from './logic.js';

// Small helpers: build elements without innerHTML, and keep data on this device only.
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && !k.includes('-') ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids.flat().filter((x) => x != null && x !== false)); return e; };
const app = document.getElementById('app');
// Leave out empty parts, which the browser would otherwise print as the word "null".
{ const put = Element.prototype.replaceChildren; Element.prototype.replaceChildren = function (...k) { put.call(this, ...k.filter((x) => x != null && x !== false)); }; }
const load = (key, fallback) => { try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { return fallback; } };
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ } };
const field = (label, input) => el('label', {}, label, input);
const KEY = 'kal-karunga'; let s = load(KEY, L.fresh()), size = s.size, chew = 0, open = null, timer;
const put = (n) => { s = n; save(KEY, s); };
const kal = el('canvas', { id: 'kal', role: 'img' }), line = el('p', { className: 'line', role: 'status' }); kal.setAttribute('aria-label', 'Kal, a purple monster');
const SAY = { gone: 'He is gone. The room is very quiet.', tiny: 'Please, just one excuse. A small one.', smug: 'I am Kal. Leave it to me. I will do it tomorrow.', huge: 'Delicious week. Do not start anything.', monster: 'I live here now. Is there more?' };
function home(message) {
  clearInterval(timer); const title = el('input', { maxLength: 100, required: true, placeholder: 'Finish the lab report' }), step = el('input', { maxLength: 100, required: true, placeholder: 'Open the file and write the title' }), err = el('p', { className: 'err', role: 'alert' }), fav = L.favourite(s); line.textContent = message ?? SAY[L.mood(s.size)];
  const form = el('form', { onsubmit: (e) => { e.preventDefault(); try { put(L.add(s, title.value, step.value)); home('One more thing for me to sit on. Unless you start?'); } catch (x) { err.textContent = x.message; } } }, el('h2', {}, 'What are you avoiding?'), field('The thing', title), field('A first step so small it feels silly', step), err, el('button', {}, 'Add it'));
  app.replaceChildren(el('h1', {}, 'Kal Karunga'), kal, line, el('ul', { id: 'tasks' }, s.tasks.map(card)), form, s.done || s.minutes || fav ? el('p', {}, `${s.done} finished, ${s.minutes} minutes worked.${fav ? ` His favourite meal: “${fav.text}” (${fav.times} times).` : ''}`) : null);
}
function card(t) {
  const err = el('p', { className: 'err', role: 'alert' }), box = el('li', {}, el('h3', {}, t.title));
  if (L.stuck(t)) { const i = el('input', { maxLength: 100, placeholder: 'Even smaller than: ' + t.step, 'aria-label': 'A smaller first step' }); box.append(el('p', {}, 'You have put this off three times. You are not lazy, the step is too big.'), el('form', { onsubmit: (e) => { e.preventDefault(); try { put(L.shrink(s, t.id, i.value)); home('Smaller? I do not like small.'); } catch (x) { err.textContent = x.message; } } }, i, err, el('button', {}, 'Shrink the step'))); }
  else if (open === t.id) { const i = el('input', { maxLength: 140, placeholder: 'It is too hot to think', 'aria-label': 'Your excuse' }); box.append(el('form', { onsubmit: (e) => { e.preventDefault(); try { put(L.postpone(s, t.id, i.value)); open = null; chew = 40; home(`“${i.value.trim()}”. Mmm. Crunchy.`); scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { err.textContent = x.message; } } }, i, err, el('button', {}, 'Feed him this excuse'))); setTimeout(() => i.focus()); }
  else box.append(el('p', {}, t.step), el('div', { className: 'row' }, el('button', { onclick: () => work(t) }, `Do it for ${L.MINUTES} minutes`), el('button', { className: 'plain', onclick: () => { open = t.id; home('Yes. Tomorrow. Tell me why?'); } }, 'Tomorrow'), el('button', { className: 'plain', onclick: () => { put(L.finish(s, t.id)); home('No! You finished it?'); } }, 'Already done')));
  return box;
}
function work(t) {
  const end = Date.now() + L.MINUTES * 60000, clock = el('p', { className: 'clock', role: 'timer' }), rest = () => Math.max(0, end - Date.now()), show = () => { const n = Math.ceil(rest() / 1000); clock.textContent = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; }; line.textContent = 'What are you doing? Stop that.';
  const stop = (m) => { clearInterval(timer); if (m) put(L.worked(s, m)); }, over = () => { stop(L.MINUTES); line.textContent = 'Ow. That was five whole minutes.'; app.replaceChildren(el('h1', {}, 'You started!'), kal, line, el('div', { className: 'row' }, el('button', { onclick: () => work(t) }, 'Five more'), el('button', { onclick: () => { put(L.finish(s, t.id)); home('No! You finished it?'); } }, 'It is finished'), el('button', { className: 'plain', onclick: () => home() }, 'Enough for now'))); };
  app.replaceChildren(el('h2', {}, t.step), clock, kal, line, el('div', { className: 'row' }, el('button', { onclick: () => { stop(Math.floor((L.MINUTES * 60000 - rest()) / 60000)); put(L.finish(s, t.id)); home('No! You finished it?'); } }, 'It is finished'), el('button', { className: 'plain', onclick: () => { stop(Math.floor((L.MINUTES * 60000 - rest()) / 60000)); home('I knew you would come back.'); } }, 'Stop')));
  show(); scrollTo(0, 0); clearInterval(timer); timer = setInterval(() => { show(); if (!rest()) over(); }, 250);
}
const g = kal.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function paint(t) {
  if (still) t = 0; size += (s.size - size) * 0.08; if (chew) chew--; const w = (kal.width = kal.clientWidth || 640), h = (kal.height = 300), r = 16 + size * 1.02, x = w / 2, y = h - 22, sq = 1 + Math.sin(t / 420) * 0.03 + (chew ? Math.sin(chew) * 0.06 : 0), m = L.mood(s.size);
  g.fillStyle = '#a9c9bf'; g.beginPath(); g.ellipse(x, y, Math.max(40, r * 1.35), 11, 0, 0, 7); g.fill();
  if (size > 1.5) {
    g.save(); g.translate(x, y); g.scale(Math.min(1.12, w / (r * 2.6)), sq); g.fillStyle = '#7b4bb3'; g.beginPath(); g.moveTo(-r * 1.1, 0); g.bezierCurveTo(-r * 1.3, -r * 1.5, -r * 0.7, -r * 2.2, 0, -r * 2.2); g.bezierCurveTo(r * 0.7, -r * 2.2, r * 1.3, -r * 1.5, r * 1.1, 0); g.fill();
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * r * 0.75, -r * 1.85); g.lineTo(d * r * 0.98, -r * 2.42); g.lineTo(d * r * 0.32, -r * 2.12); g.fillStyle = '#ffd98a'; g.fill(); }
    g.fillStyle = '#b48add'; g.beginPath(); g.ellipse(0, -r * 0.55, r * 0.68, r * 0.5, 0, 0, 7); g.fill();
    for (const d of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * r * 0.36, -r * 1.52, r * 0.25, 0, 7); g.fill(); g.fillStyle = '#1e2a35'; g.beginPath(); g.arc(d * r * 0.36 + Math.sin(t / 900) * r * 0.08, -r * 1.48, r * 0.12, 0, 7); g.fill(); if (m === 'smug' || m === 'huge') { g.fillStyle = '#7b4bb3'; g.fillRect(d * r * 0.36 - r * 0.27, -r * 1.8, r * 0.54, r * 0.24); } }
    g.fillStyle = '#3a1748'; g.beginPath(); const o = chew ? 0.12 + Math.abs(Math.sin(chew / 3)) * 0.22 : m === 'tiny' ? 0.05 : 0.17; g.ellipse(0, -r * 1.05, r * 0.42, r * o, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; if (m !== 'tiny') for (const q of [-0.22, 0, 0.22]) g.fillRect(q * r - r * 0.05, -r * (1.05 + o * 0.82), r * 0.1, r * 0.1); g.restore();
  }
  requestAnimationFrame(paint);
}
home(); requestAnimationFrame(paint);
