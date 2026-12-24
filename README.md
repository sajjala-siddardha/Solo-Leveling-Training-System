# Solo Leveling
A mobile and desktop training tracker adapted from Siddardha's Solo Leveling Training System.

[Open the deployed app](https://sololevelingfit.web.app)

## Run
Use Node 22.18+ or Node 24+, run npm ci, then npm run dev. Run node training.test.mjs and npm run build before deploying. The public folder includes the MediaPipe pose model and runtime. For a separate installation, replace firebase-config.json with your Firebase web config, change the hosting site in firebase.json and enable Google authentication with your site in authorized domains. Use a fresh Firestore database with the included rules. Never deploy these rules over unrelated collections.

## Privacy and behavior
Gmail users save workouts, preferences, gear and progress to their own Firestore document. Use one active session at a time. Wait for Cloud saved before switching devices and reload on the other device. Preview mode is temporary. Old browser-only saves are not imported. Chat is session-only. Camera frames stay in the browser. Browser speech recognition can use remote servers. The guide uses the local browser LanguageModel when already available and has a built-in fallback. Camera counts are approximate, not a form or medical assessment.

## Reminders
Auto time uses the median of the last seven recorded starts, initially 18:00. Enable alerts on each device. While running, the app checks for unfinished workouts during the hour after the scheduled time. The optional calendar export uses a fixed local time, including on completed days.

## Third-party software
MediaPipe Tasks Vision and the pose landmarker lite model from Google are bundled for local inference. See public/pose/NOTICE and public/pose/LICENSE. The source project's license is preserved.

## Hunter exchange
The free starter chest contains Dawnfang and an Insight Elixir. Daily clears earn gold. Gear adds one XP and five gold per bonus point, capped at 50 XP and 500 gold per quest. A single active elixir grants 50 extra XP on the next clear. Equipment can be upgraded three times. Run node market.test.mjs to check purchases, level locks, upgrades and sale protections.


## Campaign and daily tracking
The website and installable web app share the same build. The /download page opens installation help. Players choose a name after Gmail verification. Camera mode counts the selected exercise by joint angle. It saves counts only, not recordings. When every target is met and at least one rep came from the camera, the daily quest completes automatically. For manual sessions press Claim rewards.

Each of six gates has a scout, elite and boss. Battle stats snapshot on entry. Rewards are granted once per gate per local day, plus one daily bounty. First clears grant gear and recruit shadows. Deploy up to three shadows and promote them with essence. Daily shop chests reset at local midnight. Seven consecutive daily quest clears earn a separate weekly chest. Run node campaign.test.mjs in addition to the other tests.

Private carryovers are provisioned by the project administrator in trainingImports. Only the verified owner can read a grant. No account email or private grant is included in the client build. Game scores are client-calculated, for personal use.


## Animated encounters and controls
The scene uses original SVG parts with CSS animation. Motion can be disabled in battle. Equipment and the deployed squad are copied when entering a gate. Legacy runs without a snapshot fall back to visible equipped gear. Combat resolves once before playback. Replays render the last exchange without dispatching combat actions. Run node features.test.mjs to check snapshots, voice orders and focus behavior.

Enable System mic in a supported browser, say “System”, then issue a command. Speech recognition can send audio to the browser provider. The mic stops on hiding the app. Only explicit commands equip owned items or modify unlocked daily tasks. Typed commands in Training guide work without speech. Open Training reminder to opt in to local alerts or a separate fixed daily Google Calendar email and popup. Calendar uses calendar.app.created and a short-lived token kept in memory. The daily schedule must be stopped separately, including after uninstall.

## Optional Quest Focus
The desktop Chrome/Edge extension in focus/ redirects new YouTube and Instagram page loads only during a session the player starts. It does not track browsing history. The session ends on a local signed-in clear, midnight or explicit stop. A ten-minute pause is available. Removing the extension is always possible. Phone app restrictions must be configured separately in system settings. Package focus/ as public/quest-focus.zip before building if the extension changes.


## Automatic web releases
After a hosting release, the website and installed web app check the live HTML entry bundle on startup, return to foreground, reconnect and every five minutes while visible. If a new bundle is available the site waits for saved data, idle time and no active workout, camera, mic, chat, shop or fight before reloading. Closing and reopening loads the new release. Preview sessions and unsaved changes are excluded. The optional unpacked desktop extension is separate.


## Continuous deployment
Push to main to run the release workflow. GitHub-hosted Linux runs the test suite, packages Quest Focus, builds the website, and checks the release. Only the deploy job can obtain a short-lived Google identity. Its trust policy checks the GitHub repository ID, owner ID, main ref and workflow path. Deployment targets only the two hosting sites in firebase.json. Database rules are managed separately. Do not commit service account keys, personal data, Firebase CLI logs or local credentials.
