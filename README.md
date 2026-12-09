# Volleyball Stats

A mobile-first, offline-capable volleyball statistics tracker for four players.

## Features
- Four editable player tabs with independent accumulated statistics.
- Serving: ACE, ERROR, IN, plus an independent Undo button for the most recent serving event.
- Hitting: KILL, ERROR, IN, plus an independent Undo button for the most recent hitting event, with kill percentage calculated as `(kills - attack errors) / attack attempts`.
- Shared current-set score for Our Team and Opponent.
- Confirmation before Reset Score, Reset Stats, and CSV export.
- One CSV export containing all four players.
- Local browser storage and offline caching after the first successful visit.

## Publish with GitHub Pages
1. Create a new GitHub repository (for example, `volleyball-stats`).
2. Upload all files in this folder to the repository's root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose the `main` branch and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site. The URL will look like `https://YOUR-USERNAME.github.io/volleyball-stats/`.

## Add to iPhone Home Screen
1. Open the published URL in Safari.
2. Tap Share.
3. Choose **Add to Home Screen**.
4. Enable **Open as Web App** if shown, then tap Add.

## Data and privacy
Statistics and match settings are stored in local storage in the browser on that device. They are not uploaded to GitHub or a server. Clearing Safari website data may erase them. Export the CSV periodically as a backup. The CSV contains all four players, but not the current score.

## Notes
- The app is designed for portrait use and one-handed touch input.
- Offline support is activated after the app has been loaded successfully online at least once.
- GitHub Pages serves the files; it does not provide cross-device data synchronization.
