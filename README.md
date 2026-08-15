# QASWARA — Phase 1 scaffold

This is the Foundation-phase scaffold for QASWARA (see `QASWARA_Development_Roadmap`).
It implements the application shell, routing, design system, i18n/RTL, and the
architectural layering (DTO → repository → engine → service → UI) — **no
recommendation calculation is implemented**, by design.

Read `QASWARA_Game_Data_Map.md` first. It explains exactly why: the mechanics and
API schemas needed to calculate anything are not yet verified. Every repository and
every recommendation-engine branch in this codebase returns an explicit
`insufficient_data` / `INSUFFICIENT_DATA` / `CONFLICTING_DATA` result instead of a
guessed number — that's not a placeholder to be quietly filled in later with
made-up logic, it's the correct behavior until the underlying data is real.

## Getting started

```bash
npm install
npm run dev      # starts Vite dev server
npm run test     # runs the recommendation-engine honesty test suite
```

## Quality gate status (self-assessment against the Development Roadmap's gate)

| Check | Status |
|---|---|
| No fabricated game mechanics | ✅ — every engine branch returns INSUFFICIENT_DATA or CONFLICTING_DATA, never a made-up number |
| No fake production data | ✅ — fixtures isolated in `src/fixtures/`, never imported by `src/data`, `src/services`, or `src/engine` |
| No exposed API credentials | ✅ — no credentials exist in this codebase yet; `api/warera/` is the one place they'd ever live, and it's currently a stub |
| No recommendation calculations based on UNKNOWN mechanics | ✅ — see engine test suite |
| English works | ✅ — `src/i18n/en.json`, default locale |
| Arabic works | ✅ — `src/i18n/ar.json`, real MSA strings (not machine-literal translations) |
| RTL works | ✅ — structural, via `document.documentElement.dir` + logical Tailwind utilities (`ps-16`, `border-e`, etc.) |
| Mobile works | ✅ — bottom nav + responsive shell; **not yet tested on a real device/viewport**, only written to spec |
| Loading states | ✅ — `Skeleton` component, used in Home |
| Error states | ⚠️ Partial — `ErrorState` component exists but isn't wired to a real error condition yet (no repository produces a real error today, only `insufficient_data`) |
| Empty states | ✅ — `EmptyState` component, used throughout |
| Fixtures isolated | ✅ — see `src/fixtures/README.md` |
| External API access isolated | ✅ — no UI/service/engine code imports a network client directly; only repositories would, and they're stubs |
| Recommendation logic not embedded in UI | ✅ — `Home.tsx` calls `HomeService`, never the engine directly |

**Verified in this pass**: `npm install`, `npx tsc -b` (clean), `npx vitest run` (8/8
passing), and `npx vite build` (succeeds, 130 modules, ~87KB gzipped) were all run
against this exact codebase — it compiles and the engine's honesty guarantees hold.

**Not yet done, honestly**: no visual/browser verification (`npm run dev` + actually
looking at it) happened in this pass — layout, RTL flip, and mobile breakpoints are
written to spec but not eyeballed. Do that next, ideally on a real phone for the
mobile nav.
