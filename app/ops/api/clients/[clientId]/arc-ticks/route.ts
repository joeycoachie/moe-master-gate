import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { adminError, isArchitect, unauthorized } from '@/lib/architectGate';
import { arcMoves } from '@/lib/arcCoverage';

// Arc checklist on the client file: tick movements from any week card of the arc in one go.
// Each tick lands in that card's session for this client on the given date (created if missing,
// merged if the card's Client Log already saved one), so the card, timeline and portal all agree.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const KEY = /^[a-z]+\.M\d$/;

type StationLog = { done: boolean; apparatus: string; movement: string; note: string };
type Tick = { protocol_id: string; key: string; apparatus: string; note: string };

export async function POST(request: Request, { params }: { params: Promise<{ clientId: string }> }) {
  if (!(await isArchitect())) return unauthorized();
  const { clientId } = await params;
  if (!UUID.test(clientId)) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const date = typeof body.date === 'string' && DATE.test(body.date) ? body.date : '';
  const arcId = typeof body.arc === 'string' ? body.arc : '';
  const raw = Array.isArray(body.ticks) ? body.ticks : [];
  if (!date || !arcId || !raw.length || raw.length > 60) return NextResponse.json({ error: 'Nothing to save.' }, { status: 400 });

  const moves = await arcMoves(arcId);
  const ticks: Tick[] = [];
  for (const t of raw as Record<string, unknown>[]) {
    const m = moves.find((x) => x.protocol_id === t?.protocol_id && x.key === t?.key && x.apparatus === t?.apparatus);
    if (!m || !KEY.test(m.key)) return NextResponse.json({ error: 'Unknown movement.' }, { status: 400 });
    ticks.push({ protocol_id: m.protocol_id, key: m.key, apparatus: m.apparatus, note: typeof t.note === 'string' ? t.note.slice(0, 500) : '' });
  }

  try {
    const db = getSupabaseAdmin();
    const now = new Date().toISOString();
    const byCard = new Map<string, Tick[]>();
    for (const t of ticks) byCard.set(t.protocol_id, [...(byCard.get(t.protocol_id) ?? []), t]);

    for (const [protocol, list] of byCard) {
      // This client's entry on this card and date, if the card's Client Log (or an earlier tick) made one.
      const { data: sessions, error } = await db
        .from('arc_sessions')
        .select('id, arc_session_entries(id, client_id, stations)')
        .eq('protocol_id', protocol)
        .eq('session_date', date);
      if (error) throw new Error(error.message);
      type Entry = { id: string; client_id: string; stations: Record<string, StationLog> | null };
      let sessionId: string | null = null;
      let entry: Entry | null = null;
      for (const s of sessions ?? []) {
        const e = ((s.arc_session_entries ?? []) as Entry[]).find((x) => x.client_id === clientId);
        if (e) { sessionId = s.id; entry = e; break; }
      }
      if (!sessionId) {
        const { data, error: insErr } = await db
          .from('arc_sessions')
          .insert({ protocol_id: protocol, session_date: date, flow_format: null, note: 'Logged from the arc checklist', updated_at: now })
          .select('id')
          .single();
        if (insErr) throw new Error(insErr.message);
        sessionId = data.id as string;
      }
      const stations: Record<string, StationLog> = { ...(entry?.stations ?? {}) };
      for (const t of list) {
        const m = moves.find((x) => x.protocol_id === t.protocol_id && x.key === t.key && x.apparatus === t.apparatus)!;
        stations[t.key] = { done: true, apparatus: t.apparatus, movement: m.name, note: t.note || stations[t.key]?.note || '' };
      }
      if (entry) {
        const { error: upErr } = await db.from('arc_session_entries').update({ stations, updated_at: now }).eq('id', entry.id);
        if (upErr) throw new Error(upErr.message);
      } else {
        const { error: insErr } = await db
          .from('arc_session_entries')
          .insert({ session_id: sessionId, client_id: clientId, stations, audit: null, updated_at: now });
        if (insErr) throw new Error(insErr.message);
      }
      await db.from('arc_sessions').update({ updated_at: now }).eq('id', sessionId);
    }
    return NextResponse.json({ ok: true, saved: ticks.length });
  } catch (err) {
    return adminError(err);
  }
}
