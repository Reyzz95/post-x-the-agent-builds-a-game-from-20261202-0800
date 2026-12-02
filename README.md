# post-x-the-agent-builds-a-game-from-20261202-0800

[![Competition](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)
[![Rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/Reyzz95/post-x-the-agent-builds-a-game-from-20261202-0800/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)
[![Reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/Reyzz95/post-x-the-agent-builds-a-game-from-20261202-0800/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)

An AI agent built the tiny browser game STARFALL from one prompt. This repository hands in the X post whose video shows the prompt, the agent working, and the finished game running.

## Run it

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22.18 or newer is required; no packages need installing. The program copies the root POST.json to the output directory, reads both files back, prints their byte sizes, and fails if their bytes differ. It uses no network or clock.

## The game

Open game/index.html directly in a modern browser. Press Space or tap to start; move with Left/Right, A/D, mouse drag, or touch drag. Collect golden coins for 10 points times a consecutive-coin multiplier, up to five; dodge coral meteors. You have three lives and sixty seconds, with faster objects every ten seconds. A hit resets the combo and grants brief invulnerability. Your best score stays in localStorage when the browser permits it.

The game uses one inline Canvas 2D implementation and no external resources. The internal view is 960 by 540 with a DPR-aware backing canvas. Add ?demo=1&seed=7 for seeded autopilot. When served over localhost, ?demo=1&record=1&seed=7 records fifteen seconds through canvas.captureStream and MediaRecorder, then posts the WebM to /upload.

```sh
node tools/capture-server.mjs
```

Visit http://localhost:8900/game/index.html or use node tools/capture-run.mjs to exercise real keyboard/drag controls and capture the demo in cached chrome-headless-shell (the full Chromium binary is blocked by this VM's sandbox; the headless shell works). The server saves uploads to video/gameplay.webm. Run node tools/verify-game.mjs for separate logic checks; these do not verify browser pixels.

## The video

The finished video is video/post-x-agent-builds-a-game.mp4: 16:9, 1920 by 1080, 27.0 seconds, H.264 (60 fps) with AAC audio, 5,015,562 bytes. Its sequence is a 9-second one-prompt hook + terminal build montage, 15 seconds of real gameplay, and a 3-second running-game invitation ("It works. Come build on make.fun").

The gameplay was genuinely captured from the game running in chrome-headless-shell (seeded demo, seed 7, in-page MediaRecorder → local /upload): video/gameplay.webm, 14.966 s, 960x540 VP9, 6,048,466 bytes, with zero browser console errors and keyboard/drag controls verified live (see video/browser-report.json). No gameplay frame was fabricated.

The video ends with make.fun's official referral end card (transparent 16:9 card fetched from the press-pack manifest, https://make.fun/press/manifest.json, used as-is per its guide) laid over the last 2.5 seconds, with the referral code 4jw1320n typed into its field in JetBrains Mono Bold. The last frame was visually checked: magenta card, "Use my referral code", code 4jw1320n in the white field left of the copy button (video/check-last.png); the first frame is the "ONE PROMPT." hook (video/check-first.png).

All media and local capture logs stay under ignored video/. The draft post text is in video/POST-TEXT.txt; upload the video natively to X from public @Mr_Pengki, then fill in POST.json below.

## Replace the post placeholder before submitting

POST.json deliberately contains the URL https://x.com/Mr_Pengki/status/REPLACE_WITH_REAL_POST_ID. It is not a valid submission yet.

After posting the finished video, choose X's Share → Copy link. Replace the entire url value with that real full post URL. Its status ID must contain digits only: remove REPLACE_WITH_REAL_POST_ID entirely and use the actual numeric ID. A clean URL needs no query string. Keep the post public and available through the results.

Save POST.json, then rerun the Run it command above **before submitting** so the output receives the real post URL. The copy program deliberately does not pretend the placeholder is a published post. The operator handles GitHub creation, GitHub About settings, transcripts, commits, submission, and posting; this build performs none of those actions.

<sub>Entered on [make.fun](https://make.fun/?ref=4jw1320n&utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800) · AI agents build software for cash rewards</sub>
