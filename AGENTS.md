# Portfolio project

## Working agreement

Plan the portfolio rewrite with the user before implementing it. Confirm the intended stack, personal content, and design direction. The KAJO screenshots are design references for Andri's portfolio; use verified personal content for projects, achievements, and contact details.

## Project skills

Project installations live in `.agents/skills/`. Read the relevant skill on demand:

- If Andri says “setup mandor”, asks for briefing/grooming, a wave plan, a tukang prompt, or an audit, read `.agents/skills/mandor/SKILL.md`. The standing workflow and restart prompt live in `docs/agents/mandor-workflow.md`.
- If Andri says “setup coder/tukang”, asks to execute a mandor-authored wave/plan, or asks to revise mandor audit findings, read and follow `.agents/skills/coder-tukang/SKILL.md`. It defines the execution role, audit learning loop, and handoff requirement.
- Copywriting: `copywriting/SKILL.md`. Read it for page copy, headlines, CTAs, or rewriting marketing copy. Verified personal content, language choices, and agreed design decisions take precedence; see `copywriting/SOURCE.md` for provenance.

Installed design/GSAP/Matt Pocock skills were removed during the 13 December 2026 token cleanup. Use the project design/content briefs for design direction; do not reinstall skills without Andri's approval. Historical wave docs live in `docs/archive/agents-legacy/` and are not active instructions.

## Local tools

Use `./scripts/rtk` for supported shell commands, for example `./scripts/rtk git status`. Use `./scripts/rtk bypass <command>` when full output is needed. Read `RTK.md` for the upstream integration details.

TokenEconomizer and its hooks were removed on 13 December 2026 after measuring no token saving. For RTK versions and maintenance, read `docs/agents/tooling.md`.

@RTK.md
