# Portfolio project

## Working agreement

Plan the portfolio rewrite with the user before implementing it. Confirm the intended stack, personal content, and design direction. The KAJO screenshots are design references for Andri's portfolio; use verified personal content for projects, achievements, and contact details.

## Project skills

Project installations live in `.agents/skills/`. Read the relevant skill on demand:

- If Andri says “setup mandor”, asks for briefing/grooming, a wave plan, a tukang prompt, or an audit, read `.agents/skills/mandor/SKILL.md`. The standing workflow and restart prompt live in `docs/agents/mandor-workflow.md`.
- If Andri says “setup coder/tukang”, asks to execute a mandor-authored wave/plan, or asks to revise mandor audit findings, read and follow `.agents/skills/coder-tukang/SKILL.md`. It defines the execution role, audit learning loop, and handoff requirement.
- Frontend design: `design-taste-frontend/SKILL.md`. The user's screenshots and agreed design decisions take precedence over generic design defaults.
- Web animation: `gsap-core/SKILL.md` plus `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react`, `gsap-plugins`, `gsap-performance`, `gsap-frameworks`, and `gsap-utils` (official GSAP skills, MIT). Use for motion ideas and implementation. Adding the GSAP dependency or motion to the live site still requires a separate approved motion wave and must respect reduced-motion and performance.
- Copywriting: `copywriting/SKILL.md`. Read it for page copy, headlines, CTAs, or rewriting marketing copy. Verified personal content, language choices, and agreed design decisions take precedence; see `copywriting/SOURCE.md` for provenance.
- Response formatting when requested: `i-have-adhd/SKILL.md`.
- Engineering: Matt Pocock's installed skills cover planning, design, implementation, diagnosis, and review. Use the skill that matches the current task. Installing a skill does not authorize its actions on external services.

## Local tools

Use `./scripts/rtk` for supported shell commands, for example `./scripts/rtk git status`. Use `./scripts/rtk bypass <command>` when full output is needed. Read `RTK.md` for the upstream integration details.

Use `./scripts/te status` to inspect TokenEconomizer and `./scripts/te doctor` to diagnose its setup. Its state stays in this project's ignored `.tools/state/` directory.

For tool versions, activation, and maintenance, read `docs/agents/tooling.md`.

@RTK.md
