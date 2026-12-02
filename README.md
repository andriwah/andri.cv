# Andri Wahyudi portfolio

Minimal TanStack Start foundation using React, TypeScript, Tailwind CSS, custom CSS, and Bun. Portfolio content and visual design are intentionally not part of this foundation wave.

## Requirements

- Bun 1.4.4 (lockfile v1)
- Node.js 22 or newer, as required by the local tooling

## Local development

```bash
bun install --frozen-lockfile
bun run dev
```

The app is served at http://localhost:3000. Route files live in `src/routes`; TanStack Router generates `src/routeTree.gen.ts` during development/build.

## Checks

```bash
bun run typecheck
bun run lint
bun run build
```
