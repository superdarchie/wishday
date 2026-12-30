# Working on Wishday

The Vite project is in `react-app/`. Use Node 24 and npm. From that folder run
`npm ci`, `npm test`, `npm run build` and `npm run dev`. The build type-checks first.
Use `npm audit` for dependency review. No server, API keys or environment setup are required.

## Product checks

- Keep names, dates and gift notes on this device. Render names and notes as text.
  Never include real contacts, backups, or calendar downloads in the repository.
- Keep the birth year optional. Test local midnight, DST, year rollover and February 29.
- Test creating, reloading, editing and deleting a birthday on a small phone viewport.
  Check long names at 320px, keyboard focus and a desktop layout.
- Verify calendar files contain only names, date information and alarms. Distinguish
  downloading a file from getting a confirmed notification on a real phone.
- Run the tests and build after changes. Review both the diff and new files.
  For storage or export changes, ask for an independent privacy review.
