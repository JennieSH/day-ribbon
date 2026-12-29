# day-ribbon

**English** | [中文](README.zh.md)

Draws your 24 hours so you can see where the time goes.

Add it to your iPhone Home Screen and use it offline. There is no backend, and your records stay on your phone.

| Day | Week | History | Dark mode |
|---|---|---|---|
| ![Day ring with hours spent scrolling in the center](docs/day-en.png) | ![Ribbons for the seven days of the week, with weekly goals](docs/week-en.png) | ![Sixty days of ribbons stacked together](docs/history-en.png) | ![Day ring in dark mode](docs/day-dark-en.png) |

The screenshots use made-up data.

## How to use it

- **Day**: a 24-hour ring, with the hours you spent scrolling on your phone in the center. Your routine is filled in automatically. For each remaining gap, pick a category, then pick when it ended. Tap any block on the ring to edit it.
  Use “Start now…” to record as you go: pick a category to start, and switching to the next one ends the previous one.
- **Review / Week**: ribbons for the seven days, total scrolling time and progress on weekly goals. Tap a day to open its ring.
- **Review / History**: every day since you started, one ribbon per day. Tap a category to show only that one, or tap a day to open its ring.
- **Settings**: weekday and weekend routines, weekly goals, appearance (dark mode), language, category names and backup.

The interface is available in Chinese and English, and follows your phone's language the first time you open it. Custom category names are shared by both languages. CSV headers use the current language.

Scrolling or leisure? If you meant to do it, it's leisure. If you only noticed afterwards, it's scrolling.

## How recording works

- Each slot is 30 minutes, and a day runs from 0:00 to 24:00. If you open the app before 4 a.m., it shows yesterday by default.
- Your routine is filled in automatically only for today and yesterday. Earlier days you never opened stay blank, and you can tap “Fill in my routine” for them.
- When you change your routine, today updates too if you haven't recorded anything yet. Earlier days stay the same.
- A routine block that ends before it starts runs past midnight. It is split into the early morning and late night of the same day.
- “Start now…” rounds to the nearest half hour, and anything too short is not kept. When it ends, it replaces whatever was recorded in that time. After more than 4 hours without switching, the app assumes you forgot and asks for the end time when you next open it.
- Times follow the local clock, with no time zone stored. Old records don't move when you change time zones, and every day is drawn as 24 hours.
- The scrolling comparison with last week counts both weeks only up to the same day and time. It is hidden if more than 20% of either week is unrecorded.
- 8 hours count as 1 workday. Totals under 4 hours are not converted.

## Development

Requires Node.js 22 or later.

```bash
npm install
npm run dev        # develop with live updates
npm test           # run the tests
npm run build      # type-check and build to dist/
npm run preview    # serve the build locally; use this to test offline support
```

## Deployment

Pushing to `main` makes GitHub Actions test, build and deploy to GitHub Pages.

The first time, go to Settings → Pages in the repo and set Source to “GitHub Actions”.

After a deployment, open the app and tap “Update” when it says “New version available”.

## Backup and restore

**Removing the app from the Home Screen or changing phones erases your data.** Safari and the Home Screen app don't share data either, so always open it from the Home Screen.

- Back up: Settings → “Back up now” → choose “Save to Files” in the share sheet → iCloud Drive. The Day page reminds you after 7 days without a backup.
- Restore: Settings → “Restore…”, check the dates on both sides, then tap “Replace with backup”. This replaces all current data.
- Settings → “Export CSV” writes one row per block, for analysis in Google Sheets or Excel. It can't be used to restore.
- Backup files and CSVs contain your personal schedule. Don't put them in the repo.

## Code structure

| Location | Contents |
|---|---|
| `src/domain/` | Categories and the logic for dates, time blocks and week comparison. No UI or database code |
| `src/data/` | IndexedDB, filling in routines, backup and restore |
| `src/ui/` | The interface |
| `src/i18n.ts` | All Chinese and English text, including default category names |

## Before you change the code

- Category ids are stored in the records on people's phones, so don't change them after release. Names and colors can change: names are in `src/i18n.ts`, colors at the top of `src/style.css`.
- All interface text goes in `src/i18n.ts`, in both languages. If one is missing, `npm run typecheck` fails.
- The README has a Chinese and an English version. When you change one, change the other. English screenshots end in `-en`.
- When you change the data format, update both the version in `src/data/db.ts` and the checks in `src/data/backup.ts`, so that old backups can still be restored.
- Projects on GitHub Pages share one domain, so the database name `day-ribbon` must not clash with other projects.
- Sharing, offline use and persistent storage on iPhone only work over HTTPS. You can't test them through a local network address.
