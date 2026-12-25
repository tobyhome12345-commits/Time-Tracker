# ⚡ Get Moving

Get active, win XP, power up **Sparky** 🔥. Get Moving tracks your **active time**, indoors or outdoors. Beat your daily target and Sparky levels up; miss it and you lose XP (and Sparky can shrink!).

*(Get Moving used to be called Touch Grass. Same app, same data, new look.)*

Works 100% offline. Everything is saved on your phone.

## 📲 Install on Android

**Forever download link (always the newest version):**

### 👉 https://github.com/tobyhome12345-commits/Time-Tracker/releases/latest/download/GetMoving.apk

1. Open the link above **on your Android phone**. `GetMoving.apk` starts downloading (about 5 MB).
2. When it finishes, tap **Open** in the download notification, or open **Files → Downloads → GetMoving.apk**.
3. If Android says *"For your security, your phone is not allowed to install unknown apps from this source"*:
   tap **Settings** → switch on **Allow from this source** → tap **Back**.
4. Tap **Install**. If **Play Protect** pops up, tap **More details → Install anyway**.
   (It only warns because the app isn't from the Play Store.)
5. Tap **Open**. Say hi to Sparky 🔥

### 🔄 Updating

Every change pushed to this repo builds a new version automatically. To update, open the **same link** again, download, and tap **Update**. Your logs, streaks and Sparky's level are kept. (The old `TouchGrass.apk` link still works too: it downloads the same app.)

### ✅ First-run checklist

- [ ] Log a quick **15m** and watch the ring move toward today's target.
- [ ] Start the **activity timer**, close the app, reopen it: the timer is still running.
- [ ] *Settings → Holiday mode*: add your next school holiday.
- [ ] *Settings → Your data → Export* to save a backup (to Drive, Files, etc.).
- [ ] After an update: check your logs are still there.

## ✨ Features

**🎯 Daily targets:** 📚 school days **1h**, 🎉 weekends **2h**, 🏖️ holidays **2h every day** (all adjustable).

**⭐ XP you can win and lose**
| | XP |
|---|---|
| Hit your target | **+25** |
| Every extra minute (up to 4h) | **+1** |
| Streak bonus | **+5 per streak day** (max +25) |
| Weekend challenge complete | **+50** |
| Miss your target | **−1 per minute short** (applied at midnight) |
| 😴 Rest day (2 per week, unlimited on holidays) | ±0, streak safe |
| 🤷 "I don't remember what I did" (past days only) | ±0, counts as reaching that day's target, streak keeps going |

XP never goes below 0. Levels (and Sparky's stage, Spark → Supernova 😎) go **up and down**.

- **Today:** a day-type chip, a progress ring toward today's target, live XP (earned, or "−20 XP at risk tonight"), quick logging (15m, 30m, 1h, 2h or custom, with 12 activities split into 🌳 Outdoors and 🏠 Indoors, notes and past days), and an activity timer.
- **Sparky:** 6 evolution stages (Spark, Ember, Flame, Blaze, Fireball, Supernova) and 6 moods (sleepy, happy, cheering, worried after 5pm, droopy after losing XP, resting), plus holiday sunglasses.
- **📜 XP history:** every day's +/− XP and why, weekly totals, and level-up/down markers.
- **🏖️ Holiday mode:** add holiday periods (name + dates) and every day in them gets the holiday target.
- **🏆 Weekend challenges:** a new one each week, and only weekends and holiday days count. No pressure on school days.
- **📊 Stats:** a week chart with target markers and XP, a 📅 month calendar, and insights (hit rate, school days vs weekends, best day and week, longest session, top activities).
- **🏅 Upgradeable badges:** 18 badges that level up through 🥉 Bronze → 🥈 Silver → 🥇 Gold → 💠 Platinum → 💎 Diamond → 👑 Legend (108 medals). Example: Streak Master asks for 3 days in a row, then 7, 14, 30, 60 and 100.
- **Settings:** targets, holidays, light / dark / system theme, an accent colour, and JSON backup export and import.
- **No notifications, no accounts, no ads**, 100% offline.

## 🛠 How it's built

| | |
|---|---|
| App | React 19 + TypeScript + Vite, hand-made SVG charts and mascot, glowy dark/light themes |
| Android | Capacitor 8 (`com.touchgrass.tracker`, kept from the Touch Grass days so updates keep working), edge-to-edge |
| Storage | One JSON blob in Android SharedPreferences (`@capacitor/preferences`) |
| CI/CD | `.github/workflows/android.yml`: test → build → sign → GitHub Release, on **every push** |

```bash
npm install
npm run dev          # run in a browser
npm test             # unit tests (XP rules, day types, challenges, streaks, badges, stats, migration, backup)
npm run build        # type-check + production web build
npx cap sync android # copy the web build into the Android project
```

Each CI build gets `versionCode` = minutes since 2024-01-01, so the number only ever goes up and every APK installs as an update. Releases are named `v1.0.<build number>`; the newest is marked **Latest**, and only the newest 15 are kept.

## 🔑 Signing key: do not touch

`android/app/release.keystore` + `android/keystore.properties` sign every build with the **same key**, which is what lets updates install over the old app and keep your data. (They're committed on purpose so builds need zero setup. Only install the app from your own link above.)

**Never regenerate or replace the key.** A new key forces an uninstall, which wipes the app's data. If you ever must, use *Settings → Your data → Export* first, then *Import* after reinstalling.
