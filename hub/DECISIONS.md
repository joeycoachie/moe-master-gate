# DECISIONS · The Operator's Playbook

Things the founder has settled. **Don't re-ask them, and don't contradict them.** Only the founder adds or changes entries. An agent may write one here only when the founder stated it in plain words, and must quote the date.

Newest at the top within each section.

---

## Company-wide

- **2026-10-06 · Domain.** All products live under `theoperatorplaybook.com` as subdomains. `www`/root stay on the Gumroad store.
- **2026-10-06 · Shared source of truth.** This hub (`~/moe-master-gate/hub`) is the cross-project source of truth. Every product's instruction file points here.
- **2026-10-05 · Plain language (SYS-D028).** Every customer-facing word follows the lexicon in `moe-armory/data/lexicon.json` (ban = never use, swap = say this instead). Agents propose changes in `data/proposals.json`; only the founder edits the lexicon.
- **2026-09-29 · Architect the whole system.** When new assets or ideas arrive: audit what exists, design one architecture, ask about real gaps. Don't bolt things on piecemeal or fill gaps with guesses.
- **Standing · Naming.** Asset IDs use the SYS-D020 taxonomy (`SYS-`, `KIN-`, `MET-` prefixes) for zero collisions.
- **Standing · Scope (D-002 Base Camp Protocol).** One foundational objective at a time before expanding.

## M.O.E. Terminal

- **2026-10-06 · Address.** Instructors and the founder log in at terminal.theoperatorplaybook.com. Danny uses `/ops/login` there and lands on Roster Export.
- **2026-10-01 · Armory.** Every SYS-D022 V2.0 protocol (KIN-P0xx_Wn) goes into the Terminal's Armory (`armory/protocols/` + `lib/armory.ts`), behind the SYS.OP code. No new Vercel project per protocol.
- **2026-10-01 · Founder entry point.** The founder enters via the [SYS.OP] button on `/terminal` only. Don't send them to `/ops/*` URLs.
- **Standing · Footer.** Every M.O.E. page carries the "Cleared For Human Performance" footer.

## RECUP.STN

- **2026-10-05 · Customer naming.** HealthBar → **RECUP.STN HQ**. 90-day program → **RECUP 90**. "Shake" → **measured meal**. The partner brand isn't named publicly yet.
- **2026-09-29 · System.** The GitHub Pages site on Supabase is canonical. The React app is retired.
- **2026-09-29 · Identity and contact.** Member code `RS-XXXX`. Contact is WhatsApp or Instagram only.
- **2026-09-29 · Location.** "PHB Saujana" everywhere.
- **2026-09-29 · Brand.** Client pages use the warm RECUP.STN palette. God Terminal, posters and the marketing kit keep the dark cyan look.
- **Standing · Push.** Push to GitHub only after the founder says so.

## Intelligence Archive

- **2026-10-05 · Repo wins.** `moe-armory/data/` is the source of truth. The two claude.ai artifacts are retiring; never write to them.
- **2026-10-05 · Founder-only.** Lexicon edits and overlap/conflict calls are the founder's (HANDOVER D1).

## 2026-10-09 · Optimum Fit sunset
- Optimum Fit's retainer ends Friday 9 Oct 2026, 5 PM.
- Optimum Fit receives an export of their operational data. The Terminal software, protocols and Armory stay with The M.O.E. Group.

## 2026-10-10 · One home, one weekly ritual
- The Intelligence Archive and this hub live inside `moe-master-gate` (folders `archive/` and `hub/`). No separate repos.
- P-010 Founder's Weekly Cognitive Loop is the single weekly ritual. "Scale Faster" (7 Oct 2026) is merged into it as v4.0, not given its own ID.
- New IDs are never minted without checking the founder's O_IP_ARMORY_DATABASE sheet first, and every new or changed ID is flagged to the founder.

## 2026-10-10 · The Archive is the source of truth
- The founder's Google Sheet O_IP_ARMORY_DATABASE was imported into `archive/` in full and is frozen as of 10 Oct 2026. It is not edited again.
- Signals, doctrines, playbooks, tools and crucibles live in `archive/data/archive/`. The Forge Log (`archive/data/forge.json`) and the Digital Fleet (`archive/data/fleet.json`) are kept word-for-word.
- Every clash is a numbered gate in `archive/DECISION_GATES.md`. Agents never resolve a gate themselves; the founder says "gate G-xx: option N".
- Mae Lim = "Mae" in KIN-P016 (RA override) and KIN-P019 W1. Pei Suen and Zi Suen = the daughters in the trio. Eleine Wong is a 1-1 client, about 3 cycles in, on the Upper Crossed arc (KIN-P016) to build her shoulder frame.

## 2026-10-10 · Founder answers (roadmap v0.2)
- Ops Healthbar's 25% profit share is not active. RECUP.STN is a separate, new proof of concept. Both use Herbalife products. President's Team is still a goal.
- Monthly money floor: 3k.
- Why Optimum Fit left: they wanted the 90-day Phase 1 build to run permanently without paying the Tier 2 monthly management retainer.
- Dream buyer: a high-agency studio owner who values systems, data and accountable execution. Refused: enterprise systems at freelance rates; "busy" as an excuse to avoid decisions; free hosting or management outside an active retainer.

## 2026-10-11 · Roadmap v1.0
- Income: RM9,000 this month (peak about RM10k); floor RM3,000. The 9-to-5 rule does not apply while income stays above the floor.
- Rule A adopted: a protocol only counts once it has been used in paid work (`proven_by`). It replaces "IP Generation Velocity".
- Rule B adopted: no new framework unless it was proven in paid work and names what it replaces or merges.
- Summit (D-004): "The operating system behind every studio, clinic and recovery station that takes the body seriously."
- Optimum Fit prices for the record: build RM1,800/month (May–Sep 2026), Tier 2 RM3,200/month. The new offer's numbers (RM9,000 setup, RM1,200 licence, RM2,000 Floor Command) are a recommendation until the founder confirms them.

## 2026-10-11 · Team
- KA-Alex is an AI chatbot role, not a person. Filed as KIN-T072 (Functional Spec), next to the Tesseract (T-011/T-012) and Archivist 7 (T-025) specs. No human staff.

## 2026-10-11 · SYS-D022 V2.1 (D1–D3 approved)
- D1: the Battle Card data contract is locked for every card (armory/doctrine/SYS-D022_V2.1.md).
- D2: the apparatus registry v1.0 is approved, adding props_slider, props_band, props_freeweight and jumpboard. Jumpboard is always its own station.
- D3: arcs are client-agnostic. No names or health notes in cards; the client profile maps people to override toggles.
- D4 (KA-Alex build order) is not yet confirmed.
- The live app is terminal.theoperatorplaybook.com. The duplicate Vercel project `moe-master-gate` (moe-master-gate-roan.vercel.app) has no client-system key.

## 2026-10-11 · D4 approved · KIN-P016 length
- D4 approved as is. KA-Alex build order: (0) finish KIN-P016_W3 if already in progress, (1) KIN-P019_W1 generic reissue, (2) KIN-P019_W2, (3) KIN-P016_W3 if not already done, (4) KIN-P016_W4–W5.
- KIN-P016 Upper Crossed is a 5-week arc (W1–W5).

## 2026-10-16 · Client Portal
- Clients get a personal code to the MOE-MASTER-GATE portal (Kinetic menu Pillar 3). Eleine Wong is the pilot.
- In a client's own portal, products may be named (e.g. "Niteworks"), using the client-facing layer of the MET Product Academy (Sovereign Fuel OS). This settles gate G-24 for private client files only; public copy still follows SYS-D028.
- The portal shows a client's sessions, end-of-session checks and unlocked fuel with their dose. It never shows instructor notes, conditions, history or routing verdicts.

## 2026-10-16 · BC3 offer prices confirmed
- Kinetic Studio OS: 90-Day Setup RM9,000 (50% upfront); Studio Licence RM1,200/month, mandatory, 12-month minimum, and the system stops if unpaid; Floor Command RM2,000/month, optional.
- Client portal pilot is live: Eleine Wong has a code (issued 16 Oct). Programme shown as "The Shoulder Frame Programme".

## 2026-10-19 · SYS-D022 V2.2 · Triage Doctrine and override library
- Founder approved V2.2 ("approve V2.2 + install"). Phases 2–3 (Anchor, Crucible) are the immutable arc; Phases 1 and 4 (Primer, Unwind) are fluid triage. A card may carry several named overrides (`ra`, `clavicle`, `arch`); it replaces V2.1's single override. Doctrine: armory/doctrine/SYS-D022_V2.2.md.
- KIN-P019_W2 is now KA-Alex's Advanced Hip Armor & Triage card (19 Oct); it replaces the 11 Oct issue.

## 2026-10-20 · RECUP.STN studio outreach
- Fuel goes first: the Recovery Omakase / post-class tasting is the hook; the studio system (Kinetic) comes second, after a tasting day. Never both in one first message.
- The studio pays nothing for a tasting. Members pay a small price for the three-cup flight (price to set). Changed the same day from "first session free": free drinks for members are not sustainable.
- The offer is called "The Recovery Omakase" (not "metabolic", per RECUP's word rules).

## 2026-10-21 · RECUP.STN studio offer, second version
- After-class pilot is the default: one drink per member, chosen from the check-in, **RM18 flat per cup** (the check-in picks, so the price can't vary). No event fee for the studio.
- Studio after-class menu: **The Flow + The Build** only. The Prime (pre-training) is not approved for service. Full menu stays at RECUP.STN HQ.
- The three-drink tasting flight is only for a **full event** (open day, challenge, community morning), priced per event and agreed in writing before booking. Never free.
- Studio-facing title: **Joey, Founder, The M.O.E. Group**. Team pages keep "the Architect".
- Proof on the deck: package members collect drinks and meals at HQ every week; our coaching systems already run in high-performance studios in the Klang Valley; no mention of nutrition clubs or cafés (founder, 26 Oct 2026; partner brand never named; a studio is named only with its written OK). Add the active package-member count once counted.

## 2026-10-26 · Outreach protocol (gate G-25)
- The Phase Action Protocol is folded into SYS-P058 (Studio Infiltration Protocol) as its step-by-step checklist, v2.0. No new ID. Steps in plain words: Find, Say hello, Listen, Plan, Start. It runs in the Outreach Console.

## 2026-11-12 · SYS-D022 V2.3 · Override library on every card
- Founder: "Yes, every card." Every card in every arc carries NERVE / KNEE SHEAR, ACUTE CLAVICLE / PEC FLUSH and PRONATION / ARCH TENSION, plus the `ra` slot and its arc's own switches. Doctrine: armory/doctrine/SYS-D022_V2.3.md.
- Founder (11 Nov): TRX is on the apparatus registry. On KIN-P021 the standing TRX row is the coach's choice until W4.
- Founder (11 Nov): no paid Gemini API. KA-Alex stays in the Gemini app (copy-paste loop) until income covers it.

## 2026-11-17 · Mom Test + B2B licence (gate G-28)
- Founder: "G-28: 1". Mom Test folded into SYS-P058 as the Listen step script (v2.1). License Agreement folded into T-044 as the two-line contract (build fee + monthly hosting, hosting stops if unpaid). No new IDs.
- Build fee stays RM 5,000 (P-048). RM 1,500 one-time handover parked until a client refuses any monthly fee. A lawyer reads the contract wording before first use.

## 2026-11-17 · Diagnostics map (gate G-29)
- Founder: "gate G-29: option 1". Every question set sits in one box: who (person, business, internal) × step (qualify, intake, paid session, plan). One tool per box; the rest are folded in. Map: archive/data/compartments.json.
- Whale questions are for people only. Gyms, studios and teams get the Mom Test (SYS-P058 Listen step).

## 2026-11-17 · Health Bar is the place, RECUP.STN is what we run there
- Founder approved. The Health Bar's owner has agreed to us using the name, and there's no partner signage at the door. Use "the Health Bar" with anyone nearby or who has visited (e.g. Stephanie, Ascentium, same building). For studios across town: "RECUP.STN, based at the Health Bar in [building]". Never name the partner brand. Partly replaces the 5 Oct naming (HealthBar → RECUP.STN HQ).
- Outreach rhythm: calls Mon–Wed; anyone who hasn't picked up gets visited on Friday (one trip).

## 2026-11-27 · Every interaction gets its own notes timeline
- Founder: "decide: action: have a notes meeting timeline for each interaction", built on our protocols and the Solo Levelling idea (each interaction is a level you clear and build on).
- Meaning: every call, visit or message thread with a prospect keeps one timeline: PREP (the call card used) → NOTES (raw, in their words) → DEBRIEF (T-032) → NEXT (one action, one date). It lives on the Outreach card, so it's not a new tool.
- Health Bar mode (healthbar.html) is approved and live as option A; the 60-second demo stays for presentations (founder, 25 Nov).

## 2026-11-29 · Event price and the company one-liner
- **RECUP.STN event price approved (founder):** RM350 station fee + RM16 per drink, minimum 25 drinks. Based on Aura's research and the real cup costs in hub/RECUP_PRICING.md. First use: the SoFit proposal.
- **Company one-liner locked (founder, "lock it"):** "We build the operating systems behind high-performance teams: clinical clarity first, then execution." Founder's long form: "Human performance and execution. We architect internal operating systems for high performance by providing clinical clarity and executional reality." Use it as the first line of proposals, the MBAN/investor intro, and the email signature.

## 2026-11-30 · Peak Pilates wing proposal numbers
- Founder: build fee **RM9,000** (not RM5,000) for a 90-day wing build, paid as three RM3,000 blocks with the option to stop; system licence RM1,200/month from month 4 (12-month minimum). Teaching rates stay out of the written proposal until Peak's Pilates packages are priced; the founder's outside rate (RM280) is said verbally only.

## 2026-12-07 · QR page voucher
- Founder: "voucher: 25% drink". The QR / name-card page pop-up offers 25% off the first recovery drink, claimed by a pre-filled WhatsApp message (tick box for offers, PDPA), valid 14 days. Not RM10 off: that loses about RM3.67 on every FLOW cup (cost RM11.67, price RM18).
- The session offer (RM30 off the first session) is said in person at the counter, not shown on the page. Points stay parked.

## 2026-12-08 · First-drink offer → 10% (replaces 7 Dec 25%)
- Founder: "stick with 10% and RECUP.STN Ascension model". The Health Bar page offer is 10% off the first drink, so it sits at cup 1 of the Ascension ladder (10% → Nitric → Buddy free → 20% + activation → 25% + kit) instead of jumping to the cup-5 reward.
- Pump and other studios use the same ladder unless a different structure is agreed for that venue.

## 2026-12-08 · Pump: brief first, structure later
- Founder: the Pump proposal stays brief and simple, with one goal: a sit-down with Pump's founders and directors before their opening. Learn how they structure collaborations before setting terms.
- Only price mentioned: RM18 a cup (the standard). Road C numbers in hub/RECUP_PRICING.md stay DRAFT; nothing else changes yet.

## 2026-12-09/10 · How we talk to clients and partners (founder rules)
- **Result first, never teach (9 Dec):** "never educate our premium clients on what we know… lead with the result in one line, then offer detail only when they ask… stop showing how much you know and start showing what they will gain." Applies to every proposal, message, page and call card.
- **Law at every touchpoint (9 Dec):** written agreements, care with the law, "part of the nervous system already". Every deal states who collects the money, when Joey is paid, what happens if late, exit, client data, and no promised results.
- **Play it slow in negotiation (10 Dec):** "be a little bit stupid": ask them to explain, frame requests as if they just occurred to you, don't show how smart you are.
- **Revenue share for studio partnerships (10 Dec):** "solve their problem first… the proposal of the partnership which we will carry a revenue share instead." Applies to Peak; replaces the 30 Nov build-fee route unless the founder says otherwise.
- Connection laws the founder saved (wealthy.og): bring something, useful before familiar, study their incentives, never look hungry, speak less, soft ask, protect their reputation, be a bridge.

## 2026-12-17 · Re-entry cards are one-offs, not arcs
- Founder: "its just a one time re-ent thing when client has been mia for at least 14 days". Re-entry cards (KIN-P020_W1, KIN-P024_W1) have no weeks and belong to no arc: run one session when a client comes back after 14+ days away, then return them to their programme. They don't count toward arc completion.

## 2026-12-17 · UNWIND = KIN-P025 The Unwind Protocol (corrected 20 Dec)
- Founder asked Claude to pick the ID; founder, 20 Dec: "UNWIND is the cooldown recovery protocol, file it". Claude first filed P-050, then P-065: both wrong under SYS-D020 (new IDs carry a domain prefix; a movement protocol is KIN-). KIN-P025 is the next free number in the KIN-P sequence (Archive + Armory, highest was KIN-P024). Filed as a draft until the founder adds the locked sequence and contraindications. `npm run next-id` now picks numbers; `npm run validate` rejects new unprefixed IDs.

## 2026-12-17 · Two-door rule (founder: "yes to the two-door rule")
- **Door A (everyone, incl. studio owners in a deal):** drinks, systems, training. The Herbalife business opportunity is never raised, pitched or put in a proposal, contract or deck.
- **Door B (the opportunity):** opened only when a person asks for it themselves, as an individual, in a separate conversation (never inside a studio deal meeting).
- Signals that they're asking: how do I get the products at your price; how do you earn from this / is this your full-time; can I do what you do; can I sell these to my own clients or members; is there a discount for buying more. Answer the question in one line, then offer a separate chat. (Claude's working list; founder may amend.)
- Law: no income or earnings claims, ever (Direct Sales and Anti-Pyramid Scheme Act 1993 + Herbalife's own rules); results stay personal and unpromised.
- **Door B answers (founder's words with Claude's legal edits ⚖️; founder confirmed 20 Dec: "use your edited door B answers"):**
  1. Where do you get the products? "I get them from the US and Italy, and I buy at a distributor discount." ⚖️ Say your own discount only; a newcomer starts lower.
  2. Is this your full-time job? "No. It's the product I use with my clients because I see it work for them." ⚖️ Never "guarantees results".
  3. How do you earn from it? "There are a few ways it pays: retail and building a team. I'll show you exactly how, and the company's published average earnings, so you decide with real numbers." ⚖️ Never a figure, never "5 incomes" as a promise.
  4. Can I do what you do? "Yes. It takes real work; I'll show you what my week looks like."
  5. Is it cheaper if I buy more? "Yes, the discount grows with volume."

## 2026-12-20 · SYS-T050 Coach Standard locked
- Founder: "approved, SYS-T050 coach standard is locked". Every coach teaching under M.O.E. learns the 5-line standard in two weeks, passes the Gate Calibration test on filmed clips (8 of 9 calls match the founder's, zero false passes) and the 7-check Floor-Ready Audit, then gets a weekly V.A.E. note. Full text: archive/docs/SYS-T050.md.

## 2026-12-20 · Connections check, every reply (founder)
- Founder: "its flawed system were i have to mention about this kinetic guild first". When anything ships, is decided or unblocks, Claude checks PARKED ("Comes back when") and ROADMAP, and names every item it feeds or unblocks under **Connections**, with the exact trigger and next action, without being asked.
- Founder: replies cover why, what, how, when, where (and who, and what it costs) for every item.
