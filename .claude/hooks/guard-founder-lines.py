#!/usr/bin/env python3
"""PreToolUse guard for Google Calendar update_event.

Blocks a description change when:
  1. this session has not read the event yet (no list/get/search/create/update
     result in the transcript that carries this event id and its description), or
  2. the new description drops, rewords or moves down a founder-written block.

A founder block is a paragraph (text between blank lines) whose first line starts
with "✍️ FOUNDER", "✍ FOUNDER", "**FOUNDER" or "FOUNDER". It must appear in the new
description word for word. If the current description opens with founder blocks,
the new one must open with the same blocks, in the same order.

Founder rule, 1 Dec + 10 Dec 2026: founder lines stay word for word at the top.
"""
import json
import re
import sys

FOUNDER_START = re.compile(r"^\s*(✍️|✍)?\s*(\*\*)?\s*FOUNDER", re.UNICODE)


def deny(reason):
    print(json.dumps({
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason,
        }
    }))
    sys.exit(0)


def norm(s):
    s = re.sub(r"<br\s*/?>", "\n", s or "", flags=re.I)
    s = s.replace("\r\n", "\n").replace("\xa0", " ")
    return s


def paragraphs(desc):
    return [p.strip() for p in re.split(r"\n\s*\n", norm(desc)) if p.strip()]


def founder_blocks(desc):
    return [p for p in paragraphs(desc) if FOUNDER_START.match(p)]


def squash(s):
    return re.sub(r"\s+", " ", s).strip()


def find_desc(node, event_id, out):
    """Collect descriptions of objects whose id == event_id, in document order."""
    if isinstance(node, dict):
        if node.get("id") == event_id and isinstance(node.get("description"), str):
            out.append(node["description"])
        for v in node.values():
            find_desc(v, event_id, out)
    elif isinstance(node, list):
        for v in node:
            find_desc(v, event_id, out)
    elif isinstance(node, str) and event_id in node and node.lstrip()[:1] in "{[":
        try:
            find_desc(json.loads(node), event_id, out)
        except ValueError:
            pass


def known_descriptions(transcript_path, event_id):
    """Every description of this event seen in the session, oldest first."""
    found = []
    try:
        with open(transcript_path, encoding="utf-8") as fh:
            for line in fh:
                if event_id not in line:
                    continue
                try:
                    entry = json.loads(line)
                except ValueError:
                    continue
                content = (entry.get("message") or {}).get("content")
                if not isinstance(content, list):
                    continue
                for block in content:
                    if block.get("type") != "tool_result" or block.get("is_error"):
                        continue
                    hits = []
                    find_desc(block.get("content"), event_id, hits)
                    found.extend(hits)
    except OSError:
        return []
    return found


def main():
    data = json.load(sys.stdin)
    tool_input = data.get("tool_input") or {}
    new_desc = tool_input.get("description")
    if new_desc is None:
        sys.exit(0)  # description untouched: nothing to guard

    event_id = tool_input.get("eventId", "")
    seen = known_descriptions(data.get("transcript_path", ""), event_id)
    if not seen:
        deny(
            "Founder-line guard: read this event first (get_event with eventId "
            f"{event_id}) so its current description, including any ✍️ FOUNDER "
            "block, is known. Then copy every founder block word for word to the "
            "top of the new description."
        )

    # Union of founder blocks across every version seen this session, so a block
    # dropped by an earlier edit is still enforced.
    blocks, keys, must_lead = [], set(), False
    for desc in seen:
        paras = paragraphs(desc)
        if paras and FOUNDER_START.match(paras[0]):
            must_lead = True
        for b in founder_blocks(desc):
            if squash(b) not in keys:
                keys.add(squash(b))
                blocks.append(b)
    if not blocks:
        sys.exit(0)

    new_flat = squash(norm(new_desc))
    missing = [b for b in blocks if squash(b) not in new_flat]
    if missing:
        deny(
            "Founder-line guard: the new description drops or rewords founder-written "
            "text. Put these block(s) back word for word at the top:\n\n" + "\n\n".join(missing)
        )

    if must_lead:
        lead = {squash(p) for p in paragraphs(new_desc)[: len(blocks)]}
        if lead != keys:
            deny(
                "Founder-line guard: founder block(s) must open the description, above "
                "everything else. Move them back to the top."
            )
    sys.exit(0)


if __name__ == "__main__":
    main()
