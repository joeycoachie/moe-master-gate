// npm run validate
// Keeps the Armory from turning into a dumpster. Exits 1 on any error so it can gate commits and deploys.
import fs from 'fs';
import { loadArchive, loadLexicon, readJSON } from './lib.mjs';

const errors = [];
const warnings = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const warn = (id, msg) => warnings.push(`${id}: ${msg}`);

const { schema, entries, byId } = loadArchive();
const RELS = Object.keys(schema.relations);
const STATUSES = ['live', 'draft', 'frozen', 'retired'];
const ID_RE = /^((SYS|KIN|MET)-)?(D|P|T|C|S)-?\d{3}(-[A-Z])?$/;

// IDs
const seen = new Map();
for (const e of entries) {
  if (!e.id) { err('(no id)', `entry in ${e._coll} has no id`); continue; }
  if (seen.has(e.id)) err(e.id, `duplicate ID (also in ${seen.get(e.id)})`);
  seen.set(e.id, e._coll);
  if (!ID_RE.test(e.id)) warn(e.id, 'ID does not follow the SYS-D020 pattern');
  if (!e.name) err(e.id, 'missing name');
  if (!e.desc) err(e.id, 'missing desc');
  if (e.status && !STATUSES.includes(e.status)) err(e.id, `status "${e.status}" is not one of ${STATUSES.join(', ')}`);
  if (e.layer && !/^L[0-3]-[IP]$/.test(e.layer)) err(e.id, `layer "${e.layer}" should look like L1-I or L3-P`);
  for (const c of e.concepts || []) if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c)) err(e.id, `concept "${c}" must be kebab-case`);

  // Edges
  const pairs = new Set();
  for (const edge of e.edges || []) {
    if (!RELS.includes(edge.rel)) err(e.id, `unknown relation "${edge.rel}" (allowed: ${RELS.join(', ')})`);
    if (!edge.to) { err(e.id, 'edge with no target'); continue; }
    if (edge.to === e.id) err(e.id, 'edge points to itself');
    if (!byId.has(edge.to)) err(e.id, `edge ${edge.rel} -> ${edge.to}, but ${edge.to} is not filed`);
    const key = edge.rel + '>' + edge.to;
    if (pairs.has(key)) err(e.id, `duplicate edge ${key}`);
    pairs.add(key);
    if (['overlaps', 'conflicts', 'supersedes'].includes(edge.rel) && !edge.why) err(e.id, `${edge.rel} -> ${edge.to} needs a "why"`);
  }

  // Anything marked classified must be fully classified.
  if (e.classified) {
    if (!(e.edges || []).length) err(e.id, 'marked classified but has no edges');
    if (!(e.answers || []).length) err(e.id, 'marked classified but has no answers');
    if (!e.status) err(e.id, 'marked classified but has no status');
    if (!e.layer) err(e.id, 'marked classified but has no layer');
  }
}

// SYS-D020 numbering gates (added 20 Dec 2026 after UNWIND was filed as P-050, then P-065, before KIN-P025).
// 1. Unprefixed D/P/T IDs are the frozen legacy set from the founder's sheet. A new one is an error: use SYS-/KIN-/MET-
//    and `npm run next-id -- <PREFIX>`.
const LEGACY_MAX = { D: 19, P: 49, T: 44 };
for (const e of entries) {
  const lm = (e.id || '').match(/^([DPT])-(\d{3})/);
  if (lm && +lm[2] > LEGACY_MAX[lm[1]]) err(e.id, `new unprefixed ${lm[1]}- ID. Legacy ${lm[1]}- IDs stop at ${lm[1]}-${String(LEGACY_MAX[lm[1]]).padStart(3, '0')}; use SYS-/KIN-/MET- (SYS-D020) and npm run next-id`);
}
// 2. An Archive KIN-P number may only be reused by an Armory card if the entry says it is that arc (armory_arc: true).
{
  const armoryTs = fs.existsSync('../lib/armory.ts') ? fs.readFileSync('../lib/armory.ts', 'utf8') : '';
  const armoryNums = new Set([...armoryTs.matchAll(/id: 'KIN-P(\d{3})_W\d+'/g)].map((x) => x[1]));
  for (const e of entries) {
    const km = (e.id || '').match(/^KIN-P(\d{3})$/);
    if (km && armoryNums.has(km[1]) && !e.armory_arc) err(e.id, `the Armory already uses KIN-P${km[1]} for a card; pick npm run next-id -- KIN-P, or set armory_arc: true if this entry IS that arc`);
  }
}
// 3. Versions mean something: doc_version needs its document, the document's title line must carry that version,
//    and from v2 on the document keeps a Version history (what changed, where the old one lives).
for (const e of entries) {
  if (!e.doc_version || e.doc_path === 'entry') continue; // 'entry': the entry's own components are the document
  const f = e.doc_path ? `../${e.doc_path}` : `docs/${e.id}.md`;
  if (!fs.existsSync(f)) { err(e.id, `doc_version ${e.doc_version} but no ${f.replace(/^\.\.\//, '')}`); continue; }
  const doc = fs.readFileSync(f, 'utf8');
  const plain = doc.replace(/<[^>]+>/g, '').toLowerCase();
  if (!plain.includes('v' + e.doc_version) && !plain.includes('version ' + e.doc_version)) err(e.id, `${f.replace(/^\.\.\//, '')} never states v${e.doc_version}`);
  if (parseFloat(e.doc_version) >= 2 && !/^## Version history/m.test(doc)) warn(e.id, `${f} is v${e.doc_version} but has no "## Version history"`);
}
// 4. Every full-text document belongs to a filed entry.
for (const f of fs.readdirSync('docs').filter((x) => x.endsWith('.md'))) {
  const id = f.replace(/\.md$/, '').replace(/_v[\d.]+$/, '');
  if (!byId.has(id)) err(`docs/${f}`, `${id} is not filed in the Archive`);
}

// Diagnostics map (data/compartments.json, gate G-29): every ID must be filed, one lead per box, nothing both lead and folded.
const cmap = readJSON('data/compartments.json');
const boxKeys = new Set();
const leadIds = new Set();
for (const b of cmap.boxes) {
  const key = `${b.who}/${b.step}`;
  if (!cmap.who[b.who] || !cmap.steps[b.step]) err(`compartments/${key}`, 'unknown who or step');
  if (boxKeys.has(key)) err(`compartments/${key}`, 'box listed twice');
  boxKeys.add(key);
  if (!b.lead || !b.lead.length) err(`compartments/${key}`, 'box has no lead tool');
  const refs = [...(b.lead || []), ...(b.folded || []), ...(b.support || []), ...(b.bridge ? [b.bridge] : [])];
  for (const r of refs) if (r.id && !byId.has(r.id)) err(`compartments/${key}`, `${r.id} is not filed`);
  for (const l of b.lead || []) if (l.id) leadIds.add(l.id);
  for (const f of b.folded || []) if (!f.why) err(`compartments/${key}`, `folded ${f.id} needs a "why"`);
}
for (const b of cmap.boxes) for (const f of b.folded || []) if (leadIds.has(f.id)) err(`compartments/${b.who}/${b.step}`, `${f.id} is a lead elsewhere and folded here`);
if (!byId.has(cmap.method.id)) err('compartments', `method ${cmap.method.id} is not filed`);

// Lexicon
const lex = loadLexicon();
const lexIds = new Set();
const matchOwner = new Map();
for (const l of lex.entries) {
  const id = `lexicon/${l.id}`;
  if (lexIds.has(l.id)) err(id, 'duplicate lexicon id');
  lexIds.add(l.id);
  if (!['swap', 'ban'].includes(l.kind)) err(id, `kind must be swap or ban, got "${l.kind}"`);
  if (l.kind === 'swap' && !l.say) err(id, 'swap needs a "say"');
  if (!Array.isArray(l.match) || !l.match.length) err(id, 'needs at least one match string');
  if (!['all', 'recup'].includes(l.scope)) err(id, `scope must be all or recup, got "${l.scope}"`);
  for (const m of l.match || []) {
    if (m !== m.toLowerCase()) err(id, `match "${m}" must be lowercase`);
    if (matchOwner.has(m)) warn(id, `match "${m}" is also claimed by lexicon/${matchOwner.get(m)}`);
    else matchOwner.set(m, l.id);
  }
}

// Proposals waiting
const proposals = readJSON('data/proposals.json').filter(p => p.status === 'pending');

// Report
const classified = entries.filter(e => e.classified);
const open = [];
for (const e of entries) for (const edge of e.edges || []) {
  if (edge.rel === 'overlaps' || edge.rel === 'conflicts') open.push(`${e.id} ${edge.rel} ${edge.to}. ${edge.why || ''}`);
}

console.log(`Armory: ${entries.length} entries, ${classified.length} fully classified, ${entries.length - classified.length} still flat.`);
console.log(`Lexicon: ${lex.entries.length} entries (v${lex.version}). Pending proposals: ${proposals.length}.`);
if (open.length) {
  console.log(`\nFounder decisions open (${open.length}):`);
  open.forEach(o => console.log('  - ' + o));
}
if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  warnings.forEach(w => console.log('  ! ' + w));
}
if (errors.length) {
  console.log(`\nErrors (${errors.length}):`);
  errors.forEach(e => console.log('  x ' + e));
  process.exit(1);
}
console.log('\nValid.');
