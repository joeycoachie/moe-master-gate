import vm from 'vm';
import { ARMORY_PROTOCOLS, readProtocolHtml } from '@/lib/armory';

// Every movement in an arc, read from each week card's own PROTOCOL_DB (the cards are our own
// files in armory/protocols, so evaluating their data block is safe). One movement = one option
// at one station of one week card: the same unit the Client Log saves (station key + apparatus).

export type ArcMove = {
  protocol_id: string;
  week: number;
  key: string; // 'primer.M1'
  phase: string; // 'Primer'
  role: string;
  apparatus: string; // option key: 'cadillac'
  apparatus_label: string;
  name: string;
  setup: string;
  reps: string;
  exec: string;
  cues: Record<string, string>; // override key → cue ('lift' → 'Executed on elevated Cadillac bed…')
  cue_labels: Record<string, string>; // override key → button name ('lift' → 'OFFLOAD / NO FLOOR')
  card_default: boolean; // the card's first choice at this station
  floor: boolean; // mat option: the floor backup every station carries
};

type Option = { name?: string; setup?: string; reps?: string; exec?: string; [k: string]: unknown };
type Db = Record<string, { title?: string; stations?: Record<string, { role?: string; options?: Record<string, Option> }> }>;

const BLOCK = (html: string, name: string) => {
  const start = html.indexOf(`const ${name} =`);
  if (start === -1) return null;
  const from = html.indexOf('=', start) + 1;
  // A card's data blocks are followed by the next top-level declaration.
  const next = html.slice(from).search(/\n\s*(const|let|function)\s/);
  const text = next === -1 ? null : html.slice(from, from + next).trim().replace(/;$/, '');
  if (!text) return null;
  return vm.runInNewContext(`(${text})`, {}, { timeout: 500 });
};

const strip = (s: unknown) =>
  typeof s === 'string'
    ? s.replace(/<span[^>]*>\s*Picture it:\s*<\/span>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    : '';

const NOT_CUES = new Set(['name', 'setup', 'reps', 'exec']);
const cache = new Map<string, ArcMove[]>();

export async function arcMoves(arcId: string): Promise<ArcMove[]> {
  if (cache.has(arcId)) return cache.get(arcId)!;
  const cards = ARMORY_PROTOCOLS.filter((p) => p.id.startsWith(`${arcId}_`)).sort((a, b) => a.week - b.week);
  const out: ArcMove[] = [];
  for (const card of cards) {
    let db: Db | null = null;
    let labels: Record<string, string> = {};
    let defaults: Record<string, Record<string, string>> = {};
    const cueLabels: Record<string, string> = {};
    try {
      const html = await readProtocolHtml(card);
      db = BLOCK(html, 'PROTOCOL_DB') as Db | null;
      labels = (BLOCK(html, 'EQUIP_LABELS') as Record<string, string> | null) ?? {};
      defaults = (BLOCK(html, 'stationSelections') as Record<string, Record<string, string>> | null) ?? {};
      for (const m of html.matchAll(/id="([a-z]+)ToggleBtn"[^>]*>([\s\S]*?)<\/button>/g)) {
        const name = m[2].replace(/<[^>]+>/g, ' ').replace(/\[.?\]/g, '').replace(/\bACTIVE\b/gi, '').replace(/\s+/g, ' ').trim();
        if (name) cueLabels[m[1]] = name;
      }
      Object.assign(cueLabels, (BLOCK(html, 'OVERRIDE_LABELS') as Record<string, string> | null) ?? {});
    } catch {
      db = null; // a card that won't parse just drops out of the checklist
    }
    if (!db) continue;
    for (const [phase, ph] of Object.entries(db)) {
      const phaseName = (ph.title ?? phase).replace(/^\d+\.\s*/, '').replace(/\s*\(.*$/, '');
      for (const [st, station] of Object.entries(ph.stations ?? {})) {
        for (const [app, opt] of Object.entries(station.options ?? {})) {
          const cues: Record<string, string> = {};
          for (const [k, v] of Object.entries(opt)) {
            if (!NOT_CUES.has(k) && typeof v === 'string' && v.trim() && !/^safe\.?$/i.test(v.trim())) cues[k] = strip(v);
          }
          out.push({
            protocol_id: card.id,
            week: card.week,
            key: `${phase}.${st}`,
            phase: phaseName,
            role: station.role ?? st,
            apparatus: app,
            apparatus_label: labels[app] ?? app,
            name: strip(opt.name),
            setup: strip(opt.setup),
            reps: strip(opt.reps),
            exec: strip(opt.exec),
            cues,
            cue_labels: Object.fromEntries(Object.keys(cues).map((k) => [k, cueLabels[k] ?? k.toUpperCase()])),
            card_default: defaults[phase]?.[st] === app,
            floor: app === 'mat',
          });
        }
      }
    }
  }
  cache.set(arcId, out);
  return out;
}
