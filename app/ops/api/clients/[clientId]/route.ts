import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { adminError, isArchitect, unauthorized } from '@/lib/architectGate';
import { ARMORY_PROTOCOLS, clientArcFor } from '@/lib/armory';
import { arcMoves } from '@/lib/arcCoverage';

const CLIENT_FIELDS = 'id, full_name, format, group_label, history, conditions, avoid, current_arc, status, created_at, updated_at';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EDITABLE = ['full_name', 'format', 'group_label', 'history', 'conditions', 'avoid', 'current_arc', 'status'] as const;

// One client's profile plus their whole timeline (every arc session they were in).
export async function GET(_request: Request, { params }: { params: Promise<{ clientId: string }> }) {
  if (!(await isArchitect())) return unauthorized();
  const { clientId } = await params;
  if (!UUID.test(clientId)) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  try {
    const db = getSupabaseAdmin();
    const { data: client, error } = await db.from('clients').select(CLIENT_FIELDS).eq('id', clientId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!client) return NextResponse.json({ error: 'Not found.' }, { status: 404 });

    const { data: entries, error: entryError } = await db
      .from('arc_session_entries')
      .select('id, stations, audit, updated_at, arc_sessions(id, protocol_id, session_date, flow_format, note, arc_session_entries(clients(full_name)))')
      .eq('client_id', clientId);
    if (entryError) throw new Error(entryError.message);

    type SessionJoin = {
      id: string; protocol_id: string; session_date: string; flow_format: string | null; note: string;
      arc_session_entries: { clients: { full_name: string } | null }[];
    };
    const timeline = (entries ?? [])
      .map((e) => {
        const s = e.arc_sessions as unknown as SessionJoin | null;
        return {
          entry_id: e.id,
          stations: e.stations,
          audit: e.audit,
          session_id: s?.id ?? null,
          protocol_id: s?.protocol_id ?? '',
          session_date: s?.session_date ?? '',
          flow_format: s?.flow_format ?? null,
          session_note: s?.note ?? '',
          with: (s?.arc_session_entries ?? [])
            .map((x) => x.clients?.full_name)
            .filter((n): n is string => !!n && n !== client.full_name),
        };
      })
      .sort((a, b) => b.session_date.localeCompare(a.session_date));

    // Station 07 postural assessments logged under this client's name (instructor-run, matched by name).
    const { data: posture, error: postureError } = await db
      .from('postural_assessments')
      .select('id, instructor_name, findings, recommended_focus, notes, created_at')
      .ilike('client_name', client.full_name)
      .order('created_at', { ascending: false })
      .limit(10);
    // The current arc's week cards, so the KA-Alex brief can say where the client is and what comes next.
    // Forgiving: 'KIN-P021', 'kin-p021_w3', 'P021', 'KIN-P021 Gravity Offload' all mean KIN-P021.
    // Blank: fall back to the arc of the client's latest logged session.
    const known = [...new Set(ARMORY_PROTOCOLS.map((p) => p.id.split('_')[0]))];
    const typed = (client.current_arc ?? '').toUpperCase().match(/(?:[A-Z]+-)?P\d{3}/)?.[0] ?? '';
    const latestArc = timeline.map((t) => t.protocol_id.split('_')[0]).find((a) => known.includes(a)) ?? '';
    const arcId = known.find((k) => typed && (k === typed || k.endsWith(`-${typed}`))) ?? (typed ? '' : latestArc);
    const arcCards = arcId
      ? ARMORY_PROTOCOLS.filter((p) => p.id.startsWith(`${arcId}_`))
          .sort((a, b) => a.week - b.week)
          .map((p) => ({ id: p.id, week: p.week, title: p.title }))
      : [];
    // Every movement of the arc (each option at each station of each week), with the dates this client did it.
    type Done = { done?: boolean; apparatus?: string };
    const moves = arcId
      ? (await arcMoves(arcId)).map((m) => ({
          ...m,
          done_on: timeline
            .filter((t) => t.protocol_id === m.protocol_id)
            .filter((t) => {
              const st = (t.stations as Record<string, Done> | null)?.[m.key];
              return !!st && st.done !== false && st.apparatus === m.apparatus;
            })
            .map((t) => t.session_date)
            .sort(),
        }))
      : [];
    const arc = arcId ? { id: arcId, totalWeeks: clientArcFor(arcId)?.totalWeeks ?? arcCards.length, cards: arcCards, moves } : null;

    // Never let Station 07 break the client file (e.g. before database/24 has been run).
    return NextResponse.json({ client, timeline, arc, posture: postureError ? [] : (posture ?? []) });
  } catch (err) {
    return adminError(err);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ clientId: string }> }) {
  if (!(await isArchitect())) return unauthorized();
  const { clientId } = await params;
  if (!UUID.test(clientId)) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const update: Record<string, string | null> = {};
  for (const k of EDITABLE) {
    if (!(k in body)) continue;
    const v = body[k];
    if (v !== null && typeof v !== 'string') return NextResponse.json({ error: `Invalid ${k}.` }, { status: 400 });
    update[k] = typeof v === 'string' ? v.trim() : null;
  }
  if (update.full_name === '') return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
  if (update.format && !['1-1', 'group'].includes(update.format)) return NextResponse.json({ error: 'Invalid format.' }, { status: 400 });
  if (update.status && !['active', 'paused', 'archived'].includes(update.status)) return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
  if (!Object.keys(update).length) return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 });

  try {
    const { data, error } = await getSupabaseAdmin()
      .from('clients')
      .update({ ...update, updated_at: new Date().toISOString() })
      .eq('id', clientId)
      .select(CLIENT_FIELDS)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
    return NextResponse.json({ client: data });
  } catch (err) {
    return adminError(err);
  }
}
