// npm run next-id -- KIN-P   → the next free ID in that sequence (SYS-D020).
// Rule: an ID is unique as a whole. Each domain prefix (SYS-, KIN-, MET-) + type letter (D, P, T)
// is its own number sequence, so KIN-P016 and P-016 can both exist. Unprefixed D/P/T IDs are the
// frozen legacy set from the founder's sheet: never mint a new one.
// "Used" means the number appears anywhere we keep IDs: the Archive, the Armory, the Forge Log,
// the decision gates, the hub and the docs. Next = highest used + 1 (never fill old gaps: a gap may be a retired ID).
import fs from 'fs';
import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const REPO = path.resolve(ROOT, '..');
const arg = (process.argv[2] || '').toUpperCase();
const m = arg.match(/^(SYS|KIN|MET)-([DPT])$/);
if (!m) { console.error('Usage: npm run next-id -- SYS-P | KIN-P | MET-T | ... (domain SYS/KIN/MET + type D/P/T)'); process.exit(1); }
const files = [
  ...['protocols', 'tools', 'crucibles', 'signals'].map((c) => path.join(ROOT, 'data/archive', c + '.json')),
  path.join(ROOT, 'data/forge.json'), path.join(ROOT, 'DECISION_GATES.md'), path.join(REPO, 'lib/armory.ts'),
  ...fs.readdirSync(path.join(ROOT, 'docs')).map((f) => path.join(ROOT, 'docs', f)),
  ...fs.readdirSync(path.join(REPO, 'hub')).filter((f) => f.endsWith('.md')).map((f) => path.join(REPO, 'hub', f)),
];
const re = new RegExp(`\\b${m[1]}-${m[2]}-?(\\d{3})\\b`, 'g');
const used = new Map();
for (const f of files) {
  if (!fs.existsSync(f)) continue;
  for (const x of fs.readFileSync(f, 'utf8').matchAll(re)) (used.get(+x[1]) || used.set(+x[1], new Set()).get(+x[1])).add(path.relative(REPO, f));
}
for (const f of fs.readdirSync(path.join(REPO, 'armory/protocols'))) { const x = f.match(new RegExp(`^${m[1]}-${m[2]}(\\d{3})_`)); if (x) (used.get(+x[1]) || used.set(+x[1], new Set()).get(+x[1])).add('armory/protocols'); }
const max = Math.max(0, ...used.keys());
const next = `${m[1]}-${m[2]}${String(max + 1).padStart(3, '0')}`;
console.log(`${m[1]}-${m[2]}: highest used ${max ? `${m[1]}-${m[2]}${String(max).padStart(3, '0')}` : 'none'} (${max ? [...used.get(max)].join(', ') : '-'})`);
console.log(`Next free: ${next}`);
