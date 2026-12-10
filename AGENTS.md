# AGENTS.md

Guidance for coding agents working in this repository. The README covers the
stack, the layout and the commands; this file only adds what is easy to get
wrong.

## Checks

```bash
npm run test:run && npm run lint && npm run build
```

`npm run build` type-checks first. Android builds need the JDK from `mise.toml`:
prefix Gradle and `cap` commands with `mise exec --`.

## Layering

- `src/domain/` is pure: no React, no Capacitor, no `Date.now()` or
  `Math.random()` that a caller cannot override. Time and randomness come in as
  arguments (`now`, `rng`), which is what makes the planner and the message
  generator testable. Keep it that way and test new logic there.
- `src/native/` is the only place that imports Capacitor plugins. Every function
  there must be a no-op or a browser fallback when
  `Capacitor.isNativePlatform()` is false.
- All days are local days (`src/domain/dates.ts`). Never derive a day from an
  ISO string by slicing it: that is a UTC day.

## Copy

- The interface and every message are in French; code, comments and docs are in
  English.
- `src/domain/lines.ts` holds all of Genouille's sentences. A line is identified
  by its bank and its index, and shown lines are remembered so they do not come
  back early: append to a bank, never insert or reorder.
- Lines address anyone: no adjective or participle agreeing with the user's
  gender.
- Write the typographic apostrophe (’). Do not type non-breaking spaces by hand:
  `typeset()` in `src/domain/text.ts` adds them before `! ? ; :` at display time.

## Reminders

- Scheduling a notification whose date is already past makes the plugin fire it
  immediately. `planReminders` only returns future dates; keep that invariant.
- `syncReminders` replaces all pending notifications and is serialised: do not
  call the plugin's `schedule`/`cancel` from anywhere else.
- A change in `android/app/src/main/AndroidManifest.xml` permissions affects
  whether reminders are exact; check the merged manifest after such a change.
