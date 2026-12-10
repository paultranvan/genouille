# Genouille

A knee rehabilitation companion for Android. _Genou_ + _grenouille_: a frog keeps
an eye on the knee.

- **Log sessions**: exercise type and duration, plus two optional measures, the
  flexion angle and the foot-to-hip distance at maximum flexion, lying down.
- **Guilt-trip reminders** at 12:00 and 20:00 when nothing was logged that day.
  The tone hardens as the days without a session add up.
- **Celebrations**: each logged session earns a message it has not shown before,
  with special ones for records, streaks and milestones.
- **Progress**: flexion and distance curves, streaks, minutes per day.

The interface is in French. Everything stays on the phone: the app has no
network permission, no account and no server.

## Stack

Vite, React and TypeScript for the interface, wrapped in a
[Capacitor](https://capacitorjs.com) Android shell. Reminders are local
notifications scheduled on the phone (`@capacitor/local-notifications`); data
lives in the native key-value store (`@capacitor/preferences`).

```
src/domain/   pure logic: sessions, statistics, reminder planning, messages
src/store/    application state and persistence
src/native/   the only code that talks to Capacitor plugins
src/ui/       React components
resources/    icon and launch screen artwork (SVG)
android/      the Capacitor Android project
```

## Develop

```bash
npm install
npm run dev        # http://localhost:5183, reachable from the phone on the LAN
npm run test:run   # unit tests of src/domain
npm run lint
npm run build      # type-check, then bundle into dist/
```

In a browser everything works except the reminders, which need the installed
app.

## Build the Android app

Requirements: Node 24 or later, a JDK 21 and the Android SDK (`ANDROID_HOME`).
`mise.toml` pins the JDK; with [mise](https://mise.jdx.dev), `mise install`
fetches it and `mise exec --` runs a command with it.

```bash
mise exec -- npm run android:apk   # android/app/build/outputs/apk/debug/app-debug.apk
mise exec -- npm run android:run   # build, install and start on a connected phone
npm run assets:generate            # after changing resources/*.svg
```

The debug build is signed with the machine's debug key. Android refuses to
update an installed app with a build signed by another key: back up the data
from the settings screen before switching machines or moving to a release key.

## Release

Every push to `master` and every pull request is linted, tested and built
(`.github/workflows/ci.yml`).

Pushing a version tag builds the release APK, signs it and sends it to the
testers through Firebase App Distribution: the phone gets it in the Firebase App
Tester app. The APK is also kept as a GitHub release
(`.github/workflows/deploy.yml`):

```bash
npm version patch -m "release: %s"   # bumps package.json, commits, tags vX.Y.Z
git push --follow-tags
```

`package.json` is the only place the version is written: Gradle reads it, and
the workflow refuses a tag that disagrees with it. The signing key and the
Firebase credentials come from repository secrets; the top of the workflow
lists them and the one-time Firebase setup.

## How the reminders work

`planReminders` (`src/domain/reminders.ts`) lists the reminders of the next
six weeks: one per enabled time slot per day, skipping the slots already covered
by a session. Coming days are planned as if nothing would be logged. The plan is
rebuilt, and the pending notifications replaced, whenever a session or a setting
changes and when the app comes back to the foreground. Logging a session
therefore cancels that day's reminders; never opening the app keeps them coming.

The app holds `USE_EXACT_ALARM` so reminders fire at the set minute without
sending the user to a settings screen. The Play Store reserves that permission
for alarm clocks and calendars, which is fine for an app installed by hand.

## Data

One JSON document, saved after every change. The settings screen exports it
(backup), restores it, and exports the sessions as CSV for a spreadsheet.
Android's automatic backup is disabled, so the manual backup is the only copy.
