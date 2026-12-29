# Development notes

[Back to the README](../README.md)

## Setup

Requires Node.js 22 or later.

```bash
npm install
npm run dev        # develop with live updates
npm test           # run the tests
npm run typecheck  # check types only
npm run build      # type-check and build to dist/
npm run preview    # serve the build locally; use this to test offline support
```

## Code structure

| Location | Contents |
|---|---|
| `src/domain/` | Categories and the logic for dates, time blocks and week comparison. No UI or database code |
| `src/data/` | IndexedDB, filling in routines, backup and restore |
| `src/ui/` | The interface |
| `src/i18n.ts` | All Chinese and English text, including default category names |

## Recording rules

- Each slot is 30 minutes, and a day runs from 0:00 to 24:00. Before 4 a.m., the app shows yesterday by default.
- The routine is filled in automatically only for today and yesterday. Earlier days that were never opened stay blank until the user taps “Fill in my routine”.
- When the routine changes, today updates too if nothing has been recorded yet. Earlier days stay the same.
- A routine block that ends before it starts runs past midnight. It is split into the early morning and late night of the same day.
- “Start now…” rounds to the nearest half hour, and anything too short is not kept. When it ends, it replaces whatever was recorded in that time. After more than 4 hours without switching, the app assumes the user forgot and asks for the end time the next time it is opened.
- Times follow the local clock, with no time zone stored. Old records don't move when the time zone changes, and every day is drawn as 24 hours.
- The scrolling comparison with last week counts both weeks only up to the same day and time. It is hidden if more than 20% of either week is unrecorded.
- 8 hours count as 1 workday. Totals under 4 hours are not converted.
- Custom category names are shared by both languages. CSV headers use the current language, with one row per block.

## Deployment

Pushing to `main` makes GitHub Actions test, build and deploy to GitHub Pages.

The first time, go to Settings → Pages in the repo and set Source to “GitHub Actions”.

After a deployment, open the app and tap “Update” when it says “New version available”.

## Before you change the code

- Category ids are stored in the records on people's phones, so don't change them after release. Names and colors can change: names are in `src/i18n.ts`, colors at the top of `src/style.css`.
- All interface text goes in `src/i18n.ts`, in both languages. If one is missing, `npm run typecheck` fails.
- When you change the data format, update the checks in `src/data/backup.ts` so that old backups can still be restored. Give new fields a default, and raise the backup `version` only when older versions of the app can't read the new format. Raise the version in `src/data/db.ts` when tables or indexes change.
- Projects on GitHub Pages share one domain, so the database is named `day-ribbon` and every localStorage key starts with `day-ribbon:`. Never call `localStorage.clear()`; it would erase other projects' data.
- Sharing, offline use and persistent storage on iPhone only work over HTTPS. You can't test them through a local network address.
- Don't put backup files or CSVs in the repo. They contain personal schedules.
- The README has an English and a Traditional Chinese version. When you change one, change the other. Screenshots end in `-en` or `-zh`.
