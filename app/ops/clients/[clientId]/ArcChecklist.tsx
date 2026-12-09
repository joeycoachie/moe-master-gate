'use client';

import { useEffect, useMemo, useState } from 'react';

export type ChecklistMove = {
  protocol_id: string;
  week: number;
  key: string;
  phase: string;
  role: string;
  apparatus: string;
  apparatus_label: string;
  name: string;
  setup: string;
  reps: string;
  exec: string;
  cues: Record<string, string>;
  cue_labels: Record<string, string>;
  card_default: boolean;
  floor: boolean;
  done_on: string[];
};
export type ChecklistArc = { id: string; totalWeeks: number; cards: { id: string; week: number; title: string }[]; moves: ChecklistMove[] };

const PHASES = ['primer', 'anchor', 'crucible', 'unwind'];
const PHASE_LABEL: Record<string, string> = { primer: 'Primer', anchor: 'Anchor', crucible: 'Crucible', unwind: 'Unwind' };
const phaseOf = (m: ChecklistMove) => m.key.split('.')[0];
const stationOf = (m: ChecklistMove) => m.key.split('.')[1];
const phaseRank = (m: ChecklistMove) => {
  const i = PHASES.indexOf(phaseOf(m));
  return i === -1 ? 99 : i;
};
const id = (m: ChecklistMove) => `${m.protocol_id}|${m.key}|${m.apparatus}`;
const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const short = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

type PlanItem = { id: string; done: boolean; note: string };

// The client's whole arc on one screen: build today's session by tapping movements (or AUTO-BUILD),
// run it top to bottom in phase order, tick what was done, save. The arc is finished when every
// movement (floor backups aside) has been done once.
export default function ArcChecklist({
  clientId,
  arc,
  activeOverrides,
  onSaved,
}: {
  clientId: string;
  arc: ChecklistArc;
  activeOverrides: string[];
  onSaved: () => void;
}) {
  const byId = useMemo(() => new Map(arc.moves.map((m) => [id(m), m])), [arc.moves]);
  const counted = arc.moves.filter((m) => !m.floor);
  const left = counted.filter((m) => !m.done_on.length);
  const doneCount = counted.length - left.length;
  const pct = counted.length ? Math.round((doneCount / counted.length) * 100) : 0;

  // Today's session survives a refresh or a locked phone.
  const storeKey = `arcplan:${clientId}:${arc.id}`;
  // Only rendered in the browser (after the client file loads), so localStorage is there.
  const [plan, setPlan] = useState<PlanItem[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(storeKey) || '[]') as PlanItem[];
      return raw.filter((p) => byId.has(p.id));
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem(storeKey, JSON.stringify(plan));
  }, [plan, storeKey]);

  const [view, setView] = useState<'phase' | 'week'>('phase');
  const [phase, setPhase] = useState(PHASES[0]);
  const [week, setWeek] = useState(arc.cards[0]?.week ?? 1);
  const [showDone, setShowDone] = useState(false);
  const [showFloor, setShowFloor] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [date, setDate] = useState(todayIso());
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const inPlan = new Set(plan.map((p) => p.id));
  const add = (m: ChecklistMove) => setPlan((p) => (p.some((x) => x.id === id(m)) ? p : [...p, { id: id(m), done: false, note: '' }]));
  const remove = (pid: string) => setPlan((p) => p.filter((x) => x.id !== pid));
  const patch = (pid: string, v: Partial<PlanItem>) => setPlan((p) => p.map((x) => (x.id === pid ? { ...x, ...v } : x)));

  // The plan always reads in session order: phase first, then the order you added within the phase.
  const ordered = useMemo(
    () =>
      plan
        .map((p, i) => ({ p, m: byId.get(p.id)!, i }))
        .filter((x) => x.m)
        .sort((a, b) => phaseRank(a.m) - phaseRank(b.m) || a.i - b.i),
    [plan, byId],
  );
  const move = (pid: string, dir: -1 | 1) =>
    setPlan((p) => {
      const ph = phaseOf(byId.get(pid)!);
      const same = p.map((x, i) => ({ x, i })).filter(({ x }) => phaseOf(byId.get(x.id)!) === ph);
      const at = same.findIndex(({ x }) => x.id === pid);
      const to = same[at + dir];
      if (!to) return p;
      const n = [...p];
      [n[same[at].i], n[to.i]] = [n[to.i], n[same[at].i]];
      return n;
    });

  // AUTO-BUILD: a full session from what's left, the shape of one week card (its stations per phase),
  // earliest week first, one movement per station, nothing already in the plan.
  const autoBuild = () => {
    const firstCard = arc.cards[0]?.id;
    const slots: Record<string, number> = {};
    for (const ph of PHASES) slots[ph] = new Set(arc.moves.filter((m) => m.protocol_id === firstCard && phaseOf(m) === ph).map(stationOf)).size || 3;
    const picks: PlanItem[] = [];
    for (const ph of PHASES) {
      const have = ordered.filter((x) => phaseOf(x.m) === ph).length;
      const pool = left
        .filter((m) => phaseOf(m) === ph && !inPlan.has(id(m)))
        .sort((a, b) => a.week - b.week || stationOf(a).localeCompare(stationOf(b)) || Number(b.card_default) - Number(a.card_default));
      const usedStation = new Set<string>();
      const usedSlot = new Set(ordered.filter((x) => phaseOf(x.m) === ph).map((x) => stationOf(x.m)));
      // First pass keeps the M1 → M2 → M3 flow (one per station number); the second fills any gap.
      for (const strict of [true, false]) {
        for (const m of pool) {
          if (have + picks.filter((p) => phaseOf(byId.get(p.id)!) === ph).length >= slots[ph]) break;
          const k = `${m.week}.${m.key}`;
          if (picks.some((p) => p.id === id(m)) || usedStation.has(k) || (strict && usedSlot.has(stationOf(m)))) continue;
          usedStation.add(k);
          usedSlot.add(stationOf(m));
          picks.push({ id: id(m), done: false, note: '' });
        }
      }
      // Within a phase, run M1 → M2 → M3.
      picks.sort((a, b) => phaseRank(byId.get(a.id)!) - phaseRank(byId.get(b.id)!) || stationOf(byId.get(a.id)!).localeCompare(stationOf(byId.get(b.id)!)));
    }
    setPlan((p) => [...p, ...picks]);
    setMsg(picks.length ? `Added ${picks.length}. Swap any with ×, then add from the list below.` : 'Nothing left to add.');
  };

  const cuesFor = (m: ChecklistMove) =>
    Object.entries(m.cues).filter(([k]) => {
      if (!activeOverrides.length) return true;
      const label = (m.cue_labels[k] ?? k).toUpperCase();
      return activeOverrides.some((o) => o.toUpperCase().includes(label) || label.includes(o.toUpperCase()));
    });

  const ticked = plan.filter((p) => p.done);
  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      const ticks = ticked.map((p) => {
        const [protocol_id, key, apparatus] = p.id.split('|');
        return { protocol_id, key, apparatus, note: p.note };
      });
      const res = await fetch(`/ops/api/clients/${clientId}/arc-ticks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ arc: arc.id, date, ticks }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(body.error || 'Save failed. Nothing was lost: try again.');
        return;
      }
      const saved = new Set(ticked.map((p) => p.id));
      setPlan((p) => p.filter((x) => !saved.has(x.id)));
      setMsg(`Saved ${body.saved} as done on ${short(date)}.`);
      onSaved();
    } catch {
      setMsg('Connection failed. Your session is still here: try again.');
    } finally {
      setSaving(false);
    }
  };

  // ---------- library (below the session) ----------
  const visible = arc.moves.filter((m) => (showFloor || !m.floor) && (showDone || !m.done_on.length || inPlan.has(id(m))));
  const leftWhere = (f: (m: ChecklistMove) => boolean) => left.filter(f).length;
  const groups = useMemo(() => {
    const rows = visible
      .filter((m) => (view === 'phase' ? phaseOf(m) === phase : m.week === week))
      .sort((a, b) => (view === 'phase' ? a.week - b.week : phaseRank(a) - phaseRank(b)) || stationOf(a).localeCompare(stationOf(b)));
    const out: { label: string; role: string; moves: ChecklistMove[] }[] = [];
    for (const m of rows) {
      const label = view === 'phase' ? `W${m.week} · ${stationOf(m)}` : `${PHASE_LABEL[phaseOf(m)] ?? m.phase} · ${stationOf(m)}`;
      const g = out.find((x) => x.label === label);
      if (g) g.moves.push(m);
      else out.push({ label, role: m.role, moves: [m] });
    }
    return out;
  }, [visible, view, phase, week]);

  const tab = (on: boolean) => `px-3 py-2 text-[13px] border ${on ? 'border-[#a855f7] bg-[#3b0764] text-white' : 'border-[#333] text-[#ccc]'}`;
  const details = (m: ChecklistMove) => (
    <div className="px-3 pb-3 text-[13px] text-[#ddd] space-y-2 border-t border-[#222] pt-2">
      {m.setup && <p><span className="text-[#a855f7]">Setup:</span> {m.setup}</p>}
      {m.exec && <p className="leading-relaxed">{m.exec}</p>}
      {cuesFor(m).map(([k, v]) => (
        <p key={k} className="text-[#f59e0b]"><span className="text-[12px] uppercase">{m.cue_labels[k] ?? k}:</span> {v}</p>
      ))}
    </div>
  );

  return (
    <section className="border border-[#a855f7]/50 bg-[#0b0710] p-4 md:p-5 mb-10 font-sans">
      <div className="text-[11px] text-[#a855f7] tracking-[3px] uppercase font-mono">Arc checklist · {arc.id} · {arc.totalWeeks} weeks</div>
      {left.length === 0 ? (
        <div className="mt-3 border border-[#33e6a0] bg-[#33e6a0]/10 text-[#33e6a0] p-3 text-[15px]">
          Arc complete: all {counted.length} movements done. Ready to move to the next arc (the W4 card names it).
        </div>
      ) : (
        <p className="mt-2 text-[15px] text-white">
          <b>{doneCount}</b> of {counted.length} movements done · <b className="text-[#f59e0b]">{left.length} to go</b>
        </p>
      )}
      <div className="h-2 bg-[#222] mt-2"><div className="h-2 bg-[#a855f7]" style={{ width: `${pct}%` }} /></div>
      <div className="flex gap-3 mt-2 text-[12px] text-[#aaa] flex-wrap">
        {PHASES.map((ph) => <span key={ph}>{PHASE_LABEL[ph]} {leftWhere((m) => phaseOf(m) === ph)} left</span>)}
      </div>

      {/* ---------- TODAY'S SESSION ---------- */}
      <div className="mt-5 border border-[#33e6a0]/60 bg-[#04120c] p-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-[14px] font-bold text-[#33e6a0]">Today&apos;s session · {ordered.length} movement{ordered.length === 1 ? '' : 's'}</div>
          <div className="flex gap-2">
            {left.length > 0 && (
              <button onClick={autoBuild} className="border border-[#33e6a0] text-[#33e6a0] px-3 py-1.5 text-[12px] font-bold">AUTO-BUILD</button>
            )}
            {ordered.length > 0 && (
              <button onClick={() => { setPlan([]); setMsg(''); }} className="border border-[#444] text-[#999] px-3 py-1.5 text-[12px]">Clear</button>
            )}
          </div>
        </div>
        {ordered.length === 0 && (
          <p className="text-[13px] text-[#aaa] mt-2">
            Tap <b>AUTO-BUILD</b> for a full session from what&apos;s left (one per station, earliest week first), or tap <b>+</b> on movements below. They line up here in Primer → Anchor → Crucible → Unwind order.
          </p>
        )}
        {PHASES.map((ph) => {
          const items = ordered.filter((x) => phaseOf(x.m) === ph);
          if (!items.length) return null;
          return (
            <div key={ph} className="mt-3">
              <div className="text-[12px] text-[#33e6a0] uppercase tracking-widest">{PHASE_LABEL[ph]}</div>
              <ol className="mt-1 space-y-1">
                {items.map(({ p, m }, i) => {
                  const num = ordered.findIndex((x) => x.p.id === p.id) + 1;
                  const expanded = open === `plan:${p.id}`;
                  return (
                    <li key={p.id} className={`border ${p.done ? 'border-[#33e6a0] bg-[#33e6a0]/10' : 'border-[#2a2a2a] bg-[#0a0a0a]'}`}>
                      <div className="flex items-start gap-2 p-2.5">
                        <button
                          onClick={() => patch(p.id, { done: !p.done })}
                          aria-label={p.done ? 'Untick' : 'Mark done'}
                          className={`shrink-0 w-9 h-9 border text-[15px] font-bold ${p.done ? 'border-[#33e6a0] bg-[#33e6a0] text-black' : 'border-[#555] text-[#888]'}`}
                        >
                          {p.done ? '✓' : num}
                        </button>
                        <button onClick={() => setOpen(expanded ? null : `plan:${p.id}`)} className="text-left flex-1 min-w-0">
                          <div className="text-[14px] text-white leading-snug">{m.name}</div>
                          <div className="text-[12px] text-[#aaa] mt-0.5">
                            {m.apparatus_label}{m.reps ? ` · ${m.reps}` : ''} · W{m.week} {stationOf(m)}
                          </div>
                        </button>
                        <div className="flex flex-col gap-1 shrink-0">
                          <div className="flex gap-1">
                            <button onClick={() => move(p.id, -1)} disabled={i === 0} className="w-7 h-7 border border-[#333] text-[#aaa] text-[12px] disabled:opacity-20" aria-label="Move up">↑</button>
                            <button onClick={() => move(p.id, 1)} disabled={i === items.length - 1} className="w-7 h-7 border border-[#333] text-[#aaa] text-[12px] disabled:opacity-20" aria-label="Move down">↓</button>
                            <button onClick={() => remove(p.id)} className="w-7 h-7 border border-[#333] text-[#ef4444] text-[13px]" aria-label="Remove">×</button>
                          </div>
                        </div>
                      </div>
                      {expanded && (
                        <>
                          {details(m)}
                          <div className="px-3 pb-3">
                            <input
                              value={p.note}
                              onChange={(e) => patch(p.id, { note: e.target.value })}
                              placeholder="Note (optional)"
                              className="w-full bg-[#050505] border border-[#333] text-white text-[13px] py-2 px-3 outline-none focus:border-[#33e6a0]"
                            />
                          </div>
                        </>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
        {(ticked.length > 0 || msg) && (
          <div className="sticky bottom-0 mt-3 border border-[#33e6a0] bg-[#030303] p-3 flex items-center gap-3 flex-wrap">
            {ticked.length > 0 && (
              <>
                <label className="text-[13px] text-[#bbb] flex items-center gap-2">
                  Date
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-[#050505] border border-[#333] text-white text-[13px] py-1 px-2" />
                </label>
                <button onClick={save} disabled={saving} className="border border-[#33e6a0] bg-[#33e6a0] text-black px-4 py-2 text-[13px] font-bold disabled:opacity-50">
                  {saving ? 'Saving…' : `Save ${ticked.length} as done`}
                </button>
              </>
            )}
            {msg && <span className="text-[13px] text-[#ddd]">{msg}</span>}
          </div>
        )}
      </div>

      {/* ---------- ALL MOVEMENTS ---------- */}
      <div className="mt-6 flex items-center gap-2 flex-wrap">
        <span className="text-[12px] text-[#999] uppercase tracking-widest mr-1">Pick from</span>
        <button onClick={() => setView('phase')} className={tab(view === 'phase')}>By phase</button>
        <button onClick={() => setView('week')} className={tab(view === 'week')}>By week</button>
      </div>
      <div className="flex gap-2 mt-2 flex-wrap">
        {view === 'phase'
          ? PHASES.map((ph) => (
              <button key={ph} onClick={() => setPhase(ph)} className={tab(phase === ph)}>
                {PHASE_LABEL[ph]} · {leftWhere((m) => phaseOf(m) === ph) || '✓'}
              </button>
            ))
          : arc.cards.map((c) => (
              <button key={c.id} onClick={() => setWeek(c.week)} className={tab(week === c.week)}>
                W{c.week} · {leftWhere((m) => m.week === c.week) || '✓'}
              </button>
            ))}
      </div>
      {view === 'week' && arc.cards.find((c) => c.week === week) && (
        <a href={`/ops/armory/${arc.cards.find((c) => c.week === week)!.id}`} target="_blank" rel="noreferrer" className="inline-block mt-2 text-[12px] text-[#00e5ff] underline">
          Open the W{week} card (gates, full cues)
        </a>
      )}
      <div className="flex gap-4 mt-3 text-[13px] text-[#bbb] flex-wrap">
        <label className="flex items-center gap-2"><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> Show done ones too</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={showFloor} onChange={(e) => setShowFloor(e.target.checked)} /> Show floor backups</label>
      </div>

      <div className="mt-4 space-y-4">
        {groups.length === 0 && <p className="text-[14px] text-[#33e6a0]">Nothing left here.</p>}
        {groups.map((g) => (
          <div key={g.label}>
            <div className="text-[12px] text-[#999] uppercase tracking-wider">
              {g.label} · <span className="normal-case tracking-normal text-[#ccc]">{g.role}</span>
            </div>
            <ul className="mt-1 space-y-1">
              {g.moves.map((m) => {
                const added = inPlan.has(id(m));
                const done = m.done_on.length > 0;
                const expanded = open === id(m);
                return (
                  <li key={id(m)} className={`border ${added ? 'border-[#33e6a0]/60 bg-[#33e6a0]/5' : 'border-[#2a2a2a] bg-[#0a0a0a]'}`}>
                    <div className="flex items-start gap-3 p-2.5">
                      <button
                        onClick={() => (added ? remove(id(m)) : add(m))}
                        aria-label={added ? 'Remove from session' : 'Add to session'}
                        className={`shrink-0 w-9 h-9 border text-[18px] ${added ? 'border-[#33e6a0] bg-[#33e6a0] text-black' : 'border-[#a855f7] text-[#a855f7]'}`}
                      >
                        {added ? '✓' : '+'}
                      </button>
                      <button onClick={() => setOpen(expanded ? null : id(m))} className="text-left flex-1 min-w-0">
                        <div className="text-[14px] text-white leading-snug">{m.name}</div>
                        <div className="text-[12px] text-[#aaa] mt-0.5">
                          {m.apparatus_label}{m.reps ? ` · ${m.reps}` : ''}{m.floor ? ' · floor backup' : ''}
                          {done ? <span className="text-[#33e6a0]"> · done {m.done_on.map(short).join(', ')}</span> : null}
                        </div>
                      </button>
                    </div>
                    {expanded && details(m)}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
