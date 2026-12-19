# M.O.E. Armory

**What it is, in one line:** everything we learned the hard way, ready to use again. Pick a situation in "Use a template", copy the fill-in skeleton, paste it into any agent with the Brain Pack.

The Intelligence Archive (every doctrine, playbook, tool and crucible, linked to each other) and SYS-D028, the Plain Language Mandate. All data is plain JSON in `data/`.

```
npm run dev        # http://localhost:3000  (Archive)  ·  /mandate.html  (SYS-D028)
npm run validate   # check the data. Must pass before every commit
npm run gaps -- "how do I take someone from a post to a paid program"
npm run gate -- "text a customer will see"
```

Node 18+. Nothing to install.

- **Brief and next steps:** [HANDOVER.md](HANDOVER.md)
- **Rules for AI agents:** [AGENTS.md](AGENTS.md)
- **Classification rules:** [data/schema.json](data/schema.json)
- **Worked example:** `SYS-D028` in [data/archive/protocols.json](data/archive/protocols.json)

```
data/
  archive/protocols.json   doctrines and playbooks
  archive/tools.json       tools
  archive/crucibles.json   crucibles
  schema.json              fields, link types, gap-finder logic
  lexicon.json             SYS-D028 swap and ban list
  proposals.json           lexicon changes waiting for the founder
  audits.json              weekly after-action log
docs/<ID>.md               full text of an entry (from the founder's PDFs)
skeletons/<key>.md         fill-in templates (front matter: key, id, title, use_when, status, source, replaces)
BRAIN.md                   generated pack for every agent: npm run brain (also builds data/skeletons.json)
index.html                 Archive viewer
mandate.html               SYS-D028 page
scripts/                   validate, gaps, gate
```

## What the buttons on a card mean (standard, 20 Dec 2026)

| Button | Means | Use it when | Example |
|---|---|---|---|
| **READ THE SOURCE** | The entry's full text (`docs/<ID>.md`). Read-only. | You need to learn or check the rule | SYS-T050 Coach Standard |
| **COPY TEMPLATE** (in "Use a template") | A fill-in sheet (`skeletons/<key>.md`) for one person or one situation | You are about to use the rule on someone | Floor-Ready Audit sheet (SYS-T050), call cards (P-041) |
| **OPEN · <file>** | An attached file (`files/<ID>/…`): print file, QR, PDF | You need the object itself | Print files |

One entry can have all three. A rule you read is a source; a sheet you fill is a template.

## IDs and versions (SYS-D020, gates in `npm run validate`)

- **New IDs always carry a domain prefix:** `SYS-` (business systems), `KIN-` (movement), `MET-` (nutrition/metabolic). Unprefixed `D-`/`P-`/`T-` IDs are the frozen legacy set from the founder's sheet; the validator rejects new ones.
- **Get the number with `npm run next-id -- KIN-P`** (or SYS-P, MET-T, ...). It scans the Archive, the Armory, the Forge Log, the decision gates, the hub and the docs, and returns highest used + 1. Each prefix is its own sequence (KIN-P016 and P-016 are different IDs). Never fill a gap: it may be a retired ID.
- **A KIN-P number used by an Armory card** belongs to that arc; the validator rejects an Archive entry that reuses it unless the entry sets `armory_arc: true`.
- **A version number is shown only when it means something:** `doc_version` requires the document (`docs/<ID>.md`, or `doc_path`), the document must state that version, and from v2 on it keeps a **Version history** table: version, date, what changed, where the old one lives. Old versions are kept for history; the newest is the one in use unless the table says otherwise.
