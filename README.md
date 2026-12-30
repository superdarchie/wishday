# Wishday

A pocket birthday book built with React, TypeScript and Vite. The smiley stickers, cake and star icon are original SVG artwork.

## On your phone

1. Open the HTTPS app in Safari on iPhone or Chrome on Android. Use **Share → Add to Home Screen** on iPhone or **Install app** in Chrome’s menu on Android. Open the saved icon before entering birthdays. On some phones the browser and the installed app have separate storage.
2. Tap **Add birthday**. The first save clears the fictional examples. The year and notes are optional.
3. Tap **Calendar reminders**, choose an optional extra alert and open the downloaded calendar file in your calendar app. Save the yearly event and confirm its alerts. For the whole list, use **Settings → Calendar reminders**.

The calendar file requests a reminder at 9 am local time and optionally 1, 3 or 7 days beforehand. Calendar apps can ignore imported alarms. Some require importing the file on a computer using a synced calendar. Use a separate birthday calendar to simplify bulk replacement. The app doesn't send push notifications or synchronize subsequent edits. Repeated imports can create duplicates. February 29 birthdays are observed on the last day of February.

## Privacy and backups

The app stores names, birthdays, stickers and notes in this browser’s local storage. Anyone with access to this browser profile may see them. Downloads are ordinary files. Calendar exports omit birth years and notes. **Settings → Save backup** includes notes and years, so keep that file private. Restore asks for confirmation before replacing the list. Back up before clearing site data, switching devices or changing the app address.

## Develop

Use Node 24. From the repository root run

```sh
cd react-app
npm ci
npm test
npm run build
npm run dev
```

Tests use Vitest, jsdom and Testing Library. The build checks TypeScript and produces static files in `react-app/dist/`. Serve them over HTTPS from the root of a dedicated origin. No server database, analytics or secrets are required. Test calendar imports on each target device. A passing file test can't verify the phone's notification settings.

## Release and rollback

The first release adds the local birthday book, calendar view, yearly reminders and backup files. Redeploy the previous static build to roll back. Keep the origin and `wishday.birthdays.v1` key stable. Back up the list and test restoring it before changing the storage format.
