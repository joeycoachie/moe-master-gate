'use client';

import { useState } from 'react';
import { deviationLines, type StottFindings } from '@/lib/posturalForm';
import type { PostureRow } from './PosturePanel';

type BriefClient = { full_name: string; format: string; history: string; conditions: string; avoid: string; current_arc: string | null };
export type BriefArc = {
  id: string;
  totalWeeks: number;
  cards: { id: string; week: number; title: string }[];
  moves?: { protocol_id: string; week: number; key: string; role: string; apparatus_label: string; name: string; floor: boolean; done_on: string[] }[];
};
type BriefSession = {
  protocol_id: string;
  session_date: string;
  session_note: string;
  stations: Record<string, { done: boolean; apparatus: string; movement: string; note: string }>;
  audit: { gates?: { name: string; label: string }[]; somatic?: { label: string; checked: boolean }[]; notes?: string; verdict?: string } | null;
};

const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Where the client is in the current arc, from the Client Log, so KA-Alex can call the next card
// without the coach retyping anything: which weeks were run, how often, and how the last one went.
function arcLines(arc: BriefArc | null, timeline: BriefSession[], scrub: (t: string) => string): string[] {
  if (!arc) return [];
  const runs = timeline.filter((t) => t.protocol_id.startsWith(`${arc.id}_`)).sort((a, b) => a.session_date.localeCompare(b.session_date));
  const out = ['', `Arc position (${arc.id}, ${arc.totalWeeks} weeks, from the Client Log):`];
  for (const c of arc.cards) {
    const mine = runs.filter((r) => r.protocol_id === c.id);
    out.push(`- W${c.week} ${c.id} "${c.title}": ${mine.length ? `run ${mine.length}x (${mine.map((r) => fmt(r.session_date)).join(', ')})` : 'not run yet'}`);
  }
  const others = timeline.filter((t) => !t.protocol_id.startsWith(`${arc.id}_`)).length;
  if (others) out.push(`- Other sessions outside this arc: ${others}`);
  const counted = (arc.moves ?? []).filter((m) => !m.floor);
  const todo = counted.filter((m) => !m.done_on.length);
  if (counted.length) {
    out.push('', `Arc checklist: ${counted.length - todo.length} of ${counted.length} movements done (floor backups not counted). The arc is finished only when every movement is done.`);
    for (const c of arc.cards) {
      const w = todo.filter((m) => m.week === c.week);
      if (w.length) out.push(`- W${c.week} still to do (${w.length}): ${w.map((m) => `${m.key.split('.')[1]} ${m.name} [${m.apparatus_label}]`).join('; ')}`);
    }
  }
  const last = runs[runs.length - 1];
  if (!last) {
    out.push('', `No session logged on ${arc.id} yet. Default: run ${arc.cards[0]?.id ?? `${arc.id}_W1`}.`);
    return out;
  }
  const keys = Object.keys(last.stations ?? {});
  const skipped = keys.filter((k) => !last.stations[k].done);
  out.push('', `Last session (${fmt(last.session_date)}, ${last.protocol_id}): ${keys.length - skipped.length}/${keys.length} stations done.`);
  if (skipped.length) out.push(`- Not done: ${skipped.map((k) => `${k}${last.stations[k].note ? ` (${scrub(last.stations[k].note)})` : ''}`).join('; ')}`);
  const notes = keys.filter((k) => last.stations[k].done && last.stations[k].note).map((k) => `${k}: ${scrub(last.stations[k].note)}`);
  if (notes.length) out.push(`- Station notes: ${notes.join('; ')}`);
  const gates = last.audit?.gates ?? [];
  out.push(gates.length ? `- Exit gates: ${gates.map((g) => `${g.name} = ${g.label || 'blank'}`).join('; ')}` : '- Exit gates: not recorded');
  const felt = (last.audit?.somatic ?? []).filter((x) => x.checked).map((x) => x.label);
  if (felt.length) out.push(`- Client felt: ${felt.join(', ')}`);
  if (last.audit?.notes) out.push(`- Coach audit note: ${scrub(last.audit.notes)}`);
  if (last.audit?.verdict) out.push(`- Card's routing verdict: ${scrub(last.audit.verdict)}`);
  if (last.session_note) out.push(`- Session note: ${scrub(last.session_note)}`);
  return out;
}

// KA-Alex (on Gemini) builds the arcs. This turns the client file + latest Station 07 sheet into one
// paste-ready brief with the name taken out (D3: arcs are client-agnostic). Data in, arc out.
function buildBrief(c: BriefClient, posture: PostureRow[], timeline: BriefSession[], arc: BriefArc | null): string {
  const names = c.full_name.split(/\s+/).filter((n) => n.length > 1);
  const scrub = (t: string) => names.reduce((s, n) => s.replace(new RegExp(`\\b${n}\\b`, 'gi'), 'the client'), t).trim();
  const latest = posture.find((p) => (p.findings as StottFindings | null)?.form === 'stott-v1');
  const f = latest?.findings as StottFindings | undefined;
  const date = latest ? new Date(latest.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

  const out = [
    `KA-Alex, client brief from the Terminal (${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}). No name by design.`,
    '',
    'Source of truth: the coach\'s STOTT sheet logged in Station 07. Where any earlier dossier disagrees, the sheet wins. Never infer posture from body weight or a typical pattern.',
    '',
    `Format: ${c.format}. Current arc: ${c.current_arc || 'none yet'}.`,
  ];
  if (c.history.trim()) out.push('', 'Background:', scrub(c.history));
  if (f) {
    out.push('', `Posture (Station 07, ${date}), non-neutral findings only:`, ...deviationLines(f).map((l) => `- ${l}`));
    const s = f.sequencing;
    if (s.flat_areas || s.imbalances)
      out.push(`- Spine sequencing: flat areas ${s.flat_areas ?? '-'}${s.flat_where ? ` (${s.flat_where})` : ''}; imbalances ${s.imbalances ?? '-'}${s.imbalances_where ? ` (${s.imbalances_where})` : ''}`);
    if (latest?.notes) out.push(`- Coach note: ${scrub(latest.notes)}`);
  } else {
    out.push('', 'Posture: no Station 07 sheet yet. Ask the coach for one before building.');
  }
  if (c.conditions.trim()) out.push('', 'Conditions (turn into override toggles, never print in the card):', scrub(c.conditions));
  if (c.avoid.trim()) out.push('', 'Avoid:', scrub(c.avoid));
  out.push(...arcLines(arc, timeline, scrub));
  if (arc)
    out.push(
      '',
      'YOUR JOB TODAY: plan the next session from the "still to do" list. The client stays on this arc until every movement on it is done; only then hand over as the last week card says, overrides carried forward. Order: earliest week first, keep the Primer → Anchor → Crucible → Unwind flow (one movement per station), and a red flag last time (dizziness, breath holding, pain) means the easier option comes first.',
      'Reply format: line 1 "TODAY: <n> movements from W<x>(, W<y>)" and one line of why. Then the list, by phase: station, movement, apparatus. Then up to 3 cue changes for this client. Build no new card unless the coach asks.',
    );
  out.push(
    '',
    'Build rules: SYS-D022 V2.3 (Anchor and Crucible fixed, Primer and Unwind triage). Setup / Action / Breath / Layer format. Overrides carry forward through every week of the arc. Use an existing arc if one fits; propose a new one only if none does.',
    'Return: one complete HTML file per week, nothing after </html>, with ID, arc, week and "Replaces".',
  );
  return out.join('\n');
}

export default function AlexBrief({ client, posture, timeline, arc }: { client: BriefClient; posture: PostureRow[]; timeline: BriefSession[]; arc: BriefArc | null }) {
  const [copied, setCopied] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildBrief(client, posture, timeline, arc));
      setCopied('Copied. Paste it into KA-Alex on Gemini.');
    } catch {
      setCopied('Copy blocked by the browser. Try again.');
    }
  };
  return (
    <div className="flex items-center gap-3 flex-wrap -mt-6 mb-10">
      <button
        onClick={copy}
        className="border border-[#a855f7] text-[#a855f7] px-4 py-2 text-xs tracking-widest hover:bg-[#a855f7] hover:text-black transition-colors"
      >
        COPY BRIEF FOR KA-ALEX
      </button>
      <span className="text-[11px] text-[#888]">{copied || 'Name removed. Posture, conditions, avoid, plus where the client is in the arc and how the last session went. Alex replies with the card to run.'}</span>
    </div>
  );
}
