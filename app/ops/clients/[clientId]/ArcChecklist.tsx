'use client';

import { useMemo, useState } from 'react';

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

const id = (m: ChecklistMove) => `${m.protocol_id}|${m.key}|${m.apparatus}`;
const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const short = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

// Every movement in the client's current arc, across all its week cards, on one screen.
// The arc is finished when every movement (floor backups aside) has been done once.
// Ticks are staged, then saved together with one button.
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
  const counted = arc.moves.filter((m) => !m.floor);
  const left = counted.filter((m) => !m.done_on.length);
  const leftIn = (w: number) => left.filter((m) => m.week === w).length;
  const firstOpen = arc.cards.find((c) => leftIn(c.week) > 0)?.week ?? arc.cards[0]?.week ?? 1;

  const [week, setWeek] = useState(firstOpen);
  const [showAll, setShowAll] = useState(false);
  const [showFloor, setShowFloor] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [staged, setStaged] = useState<Record<string, string>>({}); // move id → note
  const [date, setDate] = useState(todayIso());
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const card = arc.cards.find((c) => c.week === week);
  const stations = useMemo(() => {
    const rows = arc.moves.filter((m) => m.week === week && (showFloor || !m.floor));
    const groups: { key: string; phase: string; role: string; moves: ChecklistMove[] }[] = [];
    for (const m of rows) {
      let g = groups.find((x) => x.key === m.key);
      if (!g) groups.push((g = { key: m.key, phase: m.phase, role: m.role, moves: [] }));
      g.moves.push(m);
    }
    return groups
      .map((g) => ({ ...g, moves: showAll ? g.moves : g.moves.filter((m) => !m.done_on.length || id(m) in staged) }))
      .filter((g) => g.moves.length);
  }, [arc.moves, week, showAll, showFloor, staged]);

  // Safety cues: the overrides this client had switched on in her sessions; all of them if none recorded.
  const cuesFor = (m: ChecklistMove) =>
    Object.entries(m.cues).filter(([k]) => {
      if (!activeOverrides.length) return true;
      const label = (m.cue_labels[k] ?? k).toUpperCase();
      return activeOverrides.some((o) => o.toUpperCase().includes(label) || label.includes(o.toUpperCase()));
    });

  const toggle = (m: ChecklistMove) =>
    setStaged((s) => {
      const n = { ...s };
      if (id(m) in n) delete n[id(m)];
      else n[id(m)] = '';
      return n;
    });

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      const ticks = Object.entries(staged).map(([k, note]) => {
        const [protocol_id, key, apparatus] = k.split('|');
        return { protocol_id, key, apparatus, note };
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
      setStaged({});
      setMsg(`Saved ${body.saved} as done on ${short(date)}.`);
      onSaved();
    } catch {
      setMsg('Connection failed. Your ticks are still here: try again.');
    } finally {
      setSaving(false);
    }
  };

  const doneCount = counted.length - left.length;
  const pct = counted.length ? Math.round((doneCount / counted.length) * 100) : 0;
  const nStaged = Object.keys(staged).length;

  return (
    <section className="border border-[#a855f7]/50 bg-[#0b0710] p-5 mb-10 font-sans">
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
      <div className="h-2 bg-[#222] mt-2">
        <div className="h-2 bg-[#a855f7]" style={{ width: `${pct}%` }} />
      </div>

      <div className="flex gap-2 mt-4 flex-wrap">
        {arc.cards.map((c) => (
          <button
            key={c.id}
            onClick={() => setWeek(c.week)}
            className={`px-3 py-2 text-[13px] border ${week === c.week ? 'border-[#a855f7] bg-[#3b0764] text-white' : 'border-[#333] text-[#ccc]'}`}
          >
            W{c.week} · {leftIn(c.week) ? `${leftIn(c.week)} left` : 'done ✓'}
          </button>
        ))}
      </div>

      {card && (
        <div className="flex items-center justify-between gap-3 flex-wrap mt-3">
          <div className="text-[14px] text-[#ddd]">{card.title}</div>
          <a href={`/ops/armory/${card.id}`} target="_blank" rel="noreferrer" className="text-[12px] text-[#00e5ff] underline">
            Open the W{card.week} card (gates, full cues)
          </a>
        </div>
      )}

      <div className="flex gap-4 mt-3 text-[13px] text-[#bbb]">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show done ones too
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showFloor} onChange={(e) => setShowFloor(e.target.checked)} /> Show floor backups
        </label>
      </div>

      <div className="mt-4 space-y-4">
        {stations.length === 0 && <p className="text-[14px] text-[#33e6a0]">Every movement in W{week} is done.</p>}
        {stations.map((g) => (
          <div key={g.key}>
            <div className="text-[12px] text-[#999] uppercase tracking-wider">
              {g.phase} · {g.key.split('.')[1]} · <span className="normal-case tracking-normal text-[#ccc]">{g.role}</span>
            </div>
            <ul className="mt-1 space-y-1">
              {g.moves.map((m) => {
                const on = id(m) in staged;
                const done = m.done_on.length > 0;
                const expanded = open === id(m);
                return (
                  <li key={id(m)} className={`border ${on ? 'border-[#33e6a0] bg-[#33e6a0]/10' : 'border-[#2a2a2a] bg-[#0a0a0a]'}`}>
                    <div className="flex items-start gap-3 p-3">
                      <button
                        onClick={() => toggle(m)}
                        aria-label={on ? 'Untick' : 'Mark done'}
                        className={`shrink-0 w-8 h-8 border text-[16px] ${on ? 'border-[#33e6a0] bg-[#33e6a0] text-black' : 'border-[#555] text-[#555]'}`}
                      >
                        {on ? '✓' : ''}
                      </button>
                      <button onClick={() => setOpen(expanded ? null : id(m))} className="text-left flex-1">
                        <div className="text-[14px] text-white leading-snug">{m.name}</div>
                        <div className="text-[12px] text-[#aaa] mt-0.5">
                          {m.apparatus_label}
                          {m.reps ? ` · ${m.reps}` : ''}
                          {m.floor ? ' · floor backup' : ''}
                          {done ? <span className="text-[#33e6a0]"> · done {m.done_on.map(short).join(', ')}</span> : null}
                        </div>
                      </button>
                    </div>
                    {expanded && (
                      <div className="px-3 pb-3 text-[13px] text-[#ddd] space-y-2 border-t border-[#222] pt-2">
                        {m.setup && <p><span className="text-[#a855f7]">Setup:</span> {m.setup}</p>}
                        {m.exec && <p className="leading-relaxed">{m.exec}</p>}
                        {cuesFor(m).map(([k, v]) => (
                          <p key={k} className="text-[#f59e0b]">
                            <span className="text-[12px] uppercase">{m.cue_labels[k] ?? k}:</span> {v}
                          </p>
                        ))}
                        {on && (
                          <input
                            value={staged[id(m)]}
                            onChange={(e) => setStaged((s) => ({ ...s, [id(m)]: e.target.value }))}
                            placeholder="Note (optional)"
                            className="w-full bg-[#050505] border border-[#333] text-white text-[13px] py-2 px-3 outline-none focus:border-[#33e6a0]"
                          />
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {(nStaged > 0 || msg) && (
        <div className="sticky bottom-0 mt-4 border border-[#33e6a0] bg-[#030303] p-3 flex items-center gap-3 flex-wrap">
          {nStaged > 0 && (
            <>
              <label className="text-[13px] text-[#bbb] flex items-center gap-2">
                Date
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-[#050505] border border-[#333] text-white text-[13px] py-1 px-2" />
              </label>
              <button
                onClick={save}
                disabled={saving}
                className="border border-[#33e6a0] bg-[#33e6a0] text-black px-4 py-2 text-[13px] font-bold disabled:opacity-50"
              >
                {saving ? 'Saving…' : `Save ${nStaged} as done`}
              </button>
              <button onClick={() => setStaged({})} className="text-[13px] text-[#888] underline">Clear</button>
            </>
          )}
          {msg && <span className="text-[13px] text-[#ddd]">{msg}</span>}
        </div>
      )}
    </section>
  );
}
