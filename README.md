# day-ribbon

English | [繁體中文](README.zh-TW.md)

Draws your 24 hours as a ring, so you can see where the time went, including the hours lost to scrolling on your phone. It is for anyone who wants an honest picture of their day without filling in a timesheet.

**Open the app: <https://jenniesh.github.io/day-ribbon/>**

## Highlights

- **See the whole day at once.** Every half hour has a place on the ring, and scrolling sticks out so you can't miss it.
- **Little to type.** Your routine is filled in for you. For the gaps, pick a category and an end time.
- **Spot the pattern.** Compare this week with last week, track weekly goals, or look at every day since you started, stacked as ribbons.
- **Private and offline.** No account and no server. Your records stay on your phone.

## Screenshots

| Day | Edit a block (dark mode) | Week | History |
|---|---|---|---|
| ![Day ring with hours spent scrolling in the center](docs/screenshots/day-en.png) | ![Panel for changing a block's time and category, in dark mode](docs/screenshots/edit-dark-en.png) | ![Ribbons for the days of the week, with a weekly goal](docs/screenshots/week-en.png) | ![Sixty days of ribbons stacked together](docs/screenshots/history-en.png) |

## Getting started

1. Open [day-ribbon](https://jenniesh.github.io/day-ribbon/) in Safari on your iPhone, tap the Share button and choose **Add to Home Screen**.
2. From then on, always open it from the Home Screen. Safari and the Home Screen app don't share data.
3. In **Settings**, set your **Routine** for weekdays and weekends.
4. Go to **Day** and fill in the first gap.

The app is in English and Chinese. It follows your phone's language at first, and you can switch in **Settings**.

## Using the app

**Day**
- For each gap, pick a category, then pick when it ended.
- Tap any block on the ring to open a panel where you can change its time or category, or clear it.
- To record as you go, tap **Start now…** and pick a category. Tap **Switch** when you move on, and the previous activity ends by itself.
- Swipe left or right to change the day.

**Review**
- **Week** shows seven ribbons, your total scrolling time, how it compares with last week, and progress on your weekly goals. Tap a day to open its ring, or swipe left or right to change the week.
- **History** shows one ribbon for every day since you started. Tap a category to see only that one, or tap a ribbon to open that day.

**Settings**
- Change your routine, weekly goals, appearance, language and category names.
- Back up, restore, or use **Export CSV** to analyze your records in Google Sheets or Excel.
- **Clear all data** deletes every record and setting and starts over. You can back up first.

## Keep your data safe

**Removing the app from the Home Screen or changing phones erases your data.** A backup is the only way to get it back.

- **Back up**: go to **Settings**, tap **Back up now**, choose **Save to Files** and save to iCloud Drive. After 30 days without a backup, the Day page reminds you. If you close the reminder, it comes back after 14 days.
- **Restore**: go to **Settings**, tap **Restore…**, check the dates, then tap **Replace with backup**. This replaces everything currently in the app.
- A CSV file can't be used to restore.
- Backups and CSV files contain your personal schedule, so be careful where you share them.

## FAQ

**Is it scrolling or leisure?**
If you meant to do it, it's leisure. If you only noticed afterwards, it's scrolling.

**Why does it show yesterday after midnight?**
Before 4 a.m. the app opens on yesterday, so you can finish the day before going to sleep.

**Why are some older days blank?**
Your routine is filled in automatically only for today and yesterday. On an older day, tap **Fill in my routine**.

**What if I forget to switch activities?**
After more than 4 hours, the app assumes you forgot and asks when the activity ended.

**Why is there no comparison with last week?**
It is hidden when more than 20% of the time in either week is unrecorded, because the result would be misleading.

**Which devices does it work on?**
It works on iPhone. It has also been checked in Chrome on a Mac at phone size. Other devices have not been tested.

## Under the hood

- **React and TypeScript, with no backend.** Records are stored in the browser's IndexedDB through Dexie. Restoring a backup either completes fully or changes nothing.
- **Works offline as a PWA.** Updates wait until you tap **Update**, so a reload never interrupts you while recording.
- **Hand-drawn visuals.** The ring is SVG and the history view is Canvas, with no chart library.
- **Two languages, checked by the compiler.** All text lives in one typed file, so a missing translation fails the build.
- **Tests where mistakes hurt most.** Time calculations, week comparison, and backup and restore are covered by Vitest, and every deployment runs the tests first.

## Development

Setup, code structure, deployment and the full recording rules are in the [development notes](docs/DEVELOPMENT.md).
