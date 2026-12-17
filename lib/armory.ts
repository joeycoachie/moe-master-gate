import { readFile } from 'fs/promises';
import path from 'path';

// Biomechanical Arc registry. Each protocol is a self-contained SYS-D022 battle card
// stored in armory/protocols/<id>.html — outside public/, so the only way in is the
// Architect-gated route at /ops/armory/<id>.
export type ArmoryProtocol = {
  id: string;
  arc: string;
  week: number;
  title: string;
  focus: string;
  doctrine: string;
  source: string;
  addedOn: string;
};

export const ARMORY_PROTOCOLS: ArmoryProtocol[] = [
  {
    id: 'KIN-P016_W1',
    arc: 'KIN-P016 — Upper Crossed',
    week: 1,
    title: 'Calibration to Long Stretch',
    focus: 'Scapulothoracic Calibration → Oblique Sling Pull → Long Stretch Series',
    doctrine: 'SYS-D022 V2.1',
    source: 'https://github.com/joeycoachie/KIN-P016_W1_Upper-Crossed_Advanced-Kinetic-Load (client names relabelled 11 Oct 2026)',
    addedOn: '2026-10-01',
  },
  {
    id: 'KIN-P016_W2',
    arc: 'KIN-P016 — Upper Crossed',
    week: 2,
    title: '4s Eccentric Load & Tension',
    focus: '4s Eccentric Scapular Braking → Stable-Base Anterior/Posterior Slings → 5s Long Stretch',
    doctrine: 'SYS-D022 V2.1',
    source: 'movement_os_advanced_upper_crossed_w2.html (client names relabelled 11 Oct 2026)',
    addedOn: '2026-10-02',
  },
  {
    id: 'KIN-P016_W3',
    arc: 'KIN-P016 — Upper Crossed',
    week: 3,
    title: 'Rotational Endurance & Spiral Line',
    focus: 'Thoracic Axial Rotation → Spiral Line Slings → Closed-Chain Oblique Endurance',
    doctrine: 'SYS-D022 V2.1',
    source: 'KA-Alex, 16 Oct 2026',
    addedOn: '2026-10-16',
  },
  {
    id: 'KIN-P016_W4',
    arc: 'KIN-P016 — Upper Crossed',
    week: 4,
    title: 'Posterior Sling & Arch Integration',
    focus: 'Medial Arch Rebuilding → Hip Flexor Inhibition → Posterior Oblique Sling',
    doctrine: 'SYS-D022 V2.1',
    source: 'KA-Alex reissue (full engine), 16 Oct 2026',
    addedOn: '2026-10-16',
  },
  {
    id: 'KIN-P016_W5',
    arc: 'KIN-P016 — Upper Crossed',
    week: 5,
    title: 'Mastery & Full-Chain Flow',
    focus: 'Full Kinetic Chain Mastery & Flow State Transition (arc exit test)',
    doctrine: 'SYS-D022 V2.1',
    source: 'KA-Alex reissue (full engine, 3 gates), 16 Oct 2026',
    addedOn: '2026-10-16',
  },
  {
    id: 'KIN-P020_W1',
    arc: 'Re-Entry — one-off (client away 14+ days)',
    week: 1,
    title: 'Metabolic Load & Scapular Re-Calibration',
    focus: 'Light-spring mid-back gate → heel-crush footwork and jumpboard cardio → pelvic floor integration',
    doctrine: 'SYS-D022 V2.1',
    source: 'KA-Alex, 23 Oct 2026 (toggleRA alias added, stray field removed)',
    addedOn: '2026-10-23',
  },
  {
    id: 'KIN-P024_W1',
    arc: 'Re-Entry — one-off (client away 14+ days)',
    week: 1,
    title: 'Re-Entry: Decompression & Unilateral Realignment',
    focus: 'Pelvic clock, heel footwork and right-focus single-leg press → feet-in-straps hip flush → Short Spine, mid-back pulls and Mermaid → barrel thoracic open, Eve\'s Lunge and figure-4',
    doctrine: 'SYS-D022 V2.3',
    source: 'Founder session plan, 17 Dec 2026 (first filed as KIN-P020_W2; founder: re-entry cards are one-offs, not arcs) (4 blocks, 40 min). Terminal build: Short Spine moved from Block 2 to Phase 3 and Figure-4 from Block 2 to Phase 4 so each phase has 3 stations; mat/apparatus options and the V2.3 switches added',
    addedOn: '2026-12-17',
  },
  {
    id: 'KIN-P019_W1',
    arc: 'KIN-P019 — Knee/Nerve Diagnostic & Hip Flow',
    week: 1,
    title: 'Disguised Diagnostic & Hip Engine (generic reissue)',
    focus: 'Calm Sympathetic Nerve Guarding → Eliminate Anterior Knee Shear → Build Proximal Hip Strength',
    doctrine: 'SYS-D022 V2.1',
    source: 'KA-Alex reissue v2 (client-agnostic, Hardware Matrix restored), 11 Oct 2026',
    addedOn: '2026-10-11',
  },
  {
    id: 'KIN-P019_W2',
    arc: 'KIN-P019 — Knee/Nerve Diagnostic & Hip Flow',
    week: 2,
    title: 'Advanced Hip Armor & Triage',
    focus: 'Heavy eccentrics and long-lever isometrics for the hips, vertical shins, zero knee shear; three triage overrides (nerve/knee, clavicle/pec, arch/pronation)',
    doctrine: 'SYS-D022 V2.2',
    source: 'KA-Alex (KIN-T072), 19 Oct 2026 (replaces the 11 Oct issue)',
    addedOn: '2026-10-19',
  },
  {
    id: 'KIN-P019_W3',
    arc: 'KIN-P019 — Knee/Nerve Diagnostic & Hip Flow',
    week: 3,
    title: 'Isometric Hinge & Tendon Analgesia',
    focus: 'Soft-knee (30°) hinge re-entry → shallow 30–45° isometric holds for the patellar tendon → rotation from thorax and hips; three triage overrides; every move as Setup / Action / Breath / Layer',
    doctrine: 'SYS-D022 V2.2',
    source: 'KA-Alex (KIN-T072), 29 Oct 2026 reissue: V2.2 triage (nerve/knee, clavicle/pec, arch) + Cognitive Ease format',
    addedOn: '2026-10-29',
  },
  {
    id: 'KIN-P019_W4',
    arc: 'KIN-P019 — Knee/Nerve Diagnostic & Hip Flow',
    week: 4,
    title: 'Gait & Coronal Integration (arc exit)',
    focus: 'Tripod foot and hip rotation → lateral step-downs and coronal sling → step-ups and walking propulsion; graduation test for the arc',
    doctrine: 'SYS-D022 V2.2',
    source: 'KA-Alex (KIN-T072), 2 Nov 2026 (toggleRA alias added)',
    addedOn: '2026-11-02',
  },
  {
    id: 'KIN-P021_W1',
    arc: 'KIN-P021 — Gravity Offload On-Ramp',
    week: 1,
    title: 'Breath & Finding the Curve',
    focus: 'Rib breathing, pelvic clocks and cervical nods → soft-knee footwork and light mid-back → supported core and side-hip, staged stand',
    doctrine: 'SYS-D022 V2.3',
    source: 'KA-Alex (KIN-T072), reissued 12 Nov 2026 on V2.3 (library on every option, Picture it lines, Chair/TRX/Barrel options, coach floor substitutions added). Terminal edits: override classes renamed -mod to -module; High-Box Roll Down cue rewritten to keep the head above the heart',
    addedOn: '2026-11-10',
  },
  {
    id: 'KIN-P021_W2',
    arc: 'KIN-P021 — Gravity Offload On-Ramp',
    week: 2,
    title: 'Spine That Moves',
    focus: 'Breath and gentle tilts → side-hip strength, mid-back and soft-knee footwork → assisted roll-down, knee floats and seated rotation, staged stand',
    doctrine: 'SYS-D022 V2.3',
    source: 'KA-Alex (KIN-T072), reissued 12 Nov 2026 on V2.3 (barrel straddle removed for this archetype, Chair/High Box for seated work). Terminal edits: Anchor M3 had reformer twice, so Long Box Hamstring Curls hid Parallel Footwork; Footwork kept, curl returned to Alex for a Cadillac version; switch labels written in full',
    addedOn: '2026-11-11',
  },
  {
    id: 'KIN-P021_W3',
    arc: 'KIN-P021 — Gravity Offload On-Ramp',
    week: 3,
    title: 'Even Both Sides',
    focus: 'Directional rib breath, high-hip lengthening and foot grounding → single-leg footwork, side-hip and one-arm rows → seated rotation, anti-rotation core and raised hamstring curls, staged reset',
    doctrine: 'SYS-D022 V2.3',
    source: 'KA-Alex (KIN-T072), 25 Nov 2026. Passed card check (6 overrides on every option, floor option at every station, no duplicate options, gates blank). Terminal edit: Phase 5 "Fresh Set options" (undefined) changed to "raised Cadillac or Reformer options"',
    addedOn: '2026-11-25',
  },
  {
    id: 'KIN-P021_W4',
    arc: 'KIN-P021 — Gravity Offload On-Ramp',
    week: 4,
    title: 'Up to Standing (arc exit)',
    focus: 'Seated rib stack, foot tripod and scapular glides → staged sit-to-stand, supported hinge and standing pulls → floor-based pedal press, pelvic levelling and standing anti-rotation; hand-over gate to KIN-P016 or KIN-P019',
    doctrine: 'SYS-D022 V2.3',
    source: 'KA-Alex (KIN-T072), 25 Nov 2026. Passed card check. Terminal edit: Unwind M1 "Box-Breath" renamed "Slow-Exhale" (the cue is 4s in, 6s out, not box breathing)',
    addedOn: '2026-11-25',
  },
  {
    id: 'KIN-P022_W1',
    arc: 'KIN-P022 — Kinetic Hyrox Hybrid',
    week: 1,
    title: '9-Step Chipper + Pilates Joint Armor',
    focus: 'Run 1km → Thrusters → Heavy Rows → Run → Devil Press → RDL → Lunges → Farmers Carry → Rest, each made zero-impact (vertical shins, 30° soft-knee hinge, forearm/Zercher carries); Doubles "You Go, I Go" mode',
    doctrine: 'SYS-D022 V2.3',
    source: 'movement_os_kin_p022_w1_kinetic_hyrox_hybrid.html, founder upload 8 Dec 2026. Terminal edits: Jumpboard swap-ins removed from Step 01 and Step 04 (registry rule: a Jumpboard series is its own station, never an alternative); Step 04 default now Slider Sled-Sprint',
    addedOn: '2026-12-08',
  },
  {
    id: 'KIN-P023_W1',
    arc: 'KIN-P023 — Posterior Glide & Lateral Shelf',
    week: 1,
    title: 'Posterior Glide, Lateral Shelf & Articulation',
    focus: 'Reformer Running, Mid-Back → Hundred, Leg Circles → Low-Knee Scooter and Side-Lying Upper Glute Shelf → Semi-Circle → Ladder Barrel side-waist and hip-flexor release; 3-pax studio flow',
    doctrine: 'SYS-D022 V2.3',
    source: 'movement_os_kin_p023_w1_posterior_glide_lateral_shelf.html, founder upload 8 Dec 2026. Passed card check. Terminal edit: typo "Pedal Pedal" fixed',
    addedOn: '2026-12-08',
  },
];

// What a client sees in their portal: outcome language, never the clinical label.
// An arc like KIN-P016 (Upper Crossed) is also a performance programme for clients
// without the syndrome, so clients see the result they are building.
// `totalWeeks` is the arc length when the founder has set it; `focus` lights up the body map.
export type BodyZone = 'neck' | 'shoulders' | 'upperBack' | 'core' | 'hips' | 'knees';
// `companion`: a one-off card (e.g. re-entry after 14+ days away) used alongside the client's main arc (not a new programme). It shows
// as its own session in the portal and never changes the client's programme path.
export type ClientArc = { name: string; promise: string; weeks: Record<number, string>; totalWeeks?: number; focus: BodyZone[]; companion?: boolean };

export const CLIENT_ARCS: Record<string, ClientArc> = {
  'KIN-P016': {
    name: 'The Shoulder Frame Programme',
    promise: 'Mobility, strength and control through your shoulders and upper back, so you stand taller, lift better and move freely overhead.',
    weeks: {
      1: 'Shoulder blade control and posture',
      2: 'Strength through slow, controlled lowering',
      3: 'Rotation and core connection',
      4: 'Strong feet and hips to hold your posture',
      5: 'Putting it all together',
    },
    totalWeeks: 5,
    focus: ['neck', 'shoulders', 'upperBack'],
  },
  'KIN-P020': {
    name: 'Welcome-back session',
    promise: 'A one-off session to ease you back in after time away.',
    weeks: { 1: 'Strength and stamina, shoulders kept safe' },
    focus: ['core', 'hips'],
    companion: true,
  },
  'KIN-P024': {
    name: 'Welcome-back session',
    promise: 'A one-off session to ease you back in after time away.',
    weeks: { 1: 'Unwind and realign' },
    focus: ['hips', 'upperBack'],
    companion: true,
  },
  'KIN-P019': {
    name: 'Strong Hips, Calm Knees',
    promise: 'Hip strength that protects your knees, so you can train and move without flare-ups.',
    weeks: {
      1: 'Finding your baseline',
      2: 'Hip strength without knee strain',
      3: 'Slow, steady holds for calmer knees',
      4: 'Walking and stepping with strong hips',
    },
    totalWeeks: 4,
    focus: ['hips', 'knees'],
  },
  'KIN-P021': {
    name: 'The Lighter Body Programme',
    promise: 'Gentle, supported strength that makes moving and standing feel easier, built at a pace that suits you.',
    weeks: {
      1: 'Easy breathing and finding your posture',
      2: 'A spine that moves freely',
      3: 'Both sides working evenly',
      4: 'Rising to standing with confidence',
    },
    totalWeeks: 4,
    focus: ['core', 'hips', 'knees'],
  },
};

export function clientArcFor(protocolOrArcId: string): ClientArc | undefined {
  return CLIENT_ARCS[protocolOrArcId.split('_')[0]];
}

const PROTOCOL_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

export function findProtocol(id: string): ArmoryProtocol | undefined {
  if (!PROTOCOL_ID_PATTERN.test(id)) return undefined;
  return ARMORY_PROTOCOLS.find((p) => p.id === id);
}

export async function readProtocolHtml(protocol: ArmoryProtocol): Promise<string> {
  return readFile(path.join(process.cwd(), 'armory', 'protocols', `${protocol.id}.html`), 'utf8');
}

export function groupByArc(protocols: ArmoryProtocol[]): [string, ArmoryProtocol[]][] {
  const arcs = new Map<string, ArmoryProtocol[]>();
  for (const p of protocols) {
    arcs.set(p.arc, [...(arcs.get(p.arc) ?? []), p]);
  }
  return [...arcs.entries()].map(([arc, list]) => [arc, list.sort((a, b) => a.week - b.week)]);
}
