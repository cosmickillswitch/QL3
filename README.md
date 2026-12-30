# Questlog

A quest log, planner, diary, mood and karma tracker, meditation timer, food log and training log in one app, with an avatar who levels up as you do, in 8-bit or anime.

## Updating from version 1
1. In the app you use now: Settings → **Download backup**. Keep that file.
2. Upload every file in this folder to your repository, replacing the old ones. Open the app twice so the new version loads.
3. **To remove the gap at the bottom on iPhone**, open the site in Safari and choose Share → Add to Home Screen again. iOS fixes the screen layout when an icon is added, so the old icon keeps the gap.
4. Open the new icon, then Settings → **Restore backup** and pick the file. Check everything is there, and only then delete the old icon. Deleting an icon also deletes what was saved in it.

## New install on GitHub Pages
1. Make a repository (for example `questlog`) and upload every file in this folder to its root.
2. In Settings → Pages, choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
3. Open `https://<your-username>.github.io/questlog/` and choose Add to Home Screen (iPhone and iPad), Install app (Android), or File → Add to Dock (Safari on a Mac).

## What's inside
- **Home**: your avatar's scene, the 8-bit and anime switch, the quest you are tracking, today, people and pets, and a one-tap day off.
- **Quests**: main quests, side quests and errands with objectives and four difficulties. Bet against the clock for half as much XP again. A dare board deals three small challenges a day.
- **Tabs**: slide along the bar at the bottom to reach every tab.
- **Plan**: hold an item and slide it up or down the timeline to change its time.
- **Plan**, **Diary**, **Thoughts**, **Train**, **Food**, **Skills**, **Stats**: as before. The diary now writes down finished quests, plans, workouts, sessions, meditation and habits by itself. Diary entries and thoughts can be weighed up morally, from devil to angel.
- **Meditate**: an unguided timer with eight soundscapes made on the device, each with an 8-bit and an anime scene.
- **Karma**: mood colours your aura, food, water, movement and sleep make you glow or go undead, and habits and morals grow a halo and wings, or horns. Each layer has its own switch.
- **Wardrobe**: 29 hairstyles, 36 outfits, 15 extras, and pets (16 kinds of dog, plus cats and rabbits).
- **Low-demand mode** (Settings): invitations instead of instructions, no streaks or done-counts, nothing is ever overdue.

## Files
`core.js` data, XP, tabs, screen fit · `pixel.js` 8-bit artist · `anime.js` anime characters and pets · `anime-scenes.js` anime places · `wardrobe.js`, `people.js` · `quests.js`, `plan.js`, `diary.js`, `thoughts.js`, `meditate.js`, `sound.js`, `karma.js`, `food.js`, `train.js`, `skills.js`, `stats.js`, `home.js` · `app.js` starts everything · `app.css` the look.

## Your data
Everything is stored on the device, in the browser (photos and files in IndexedDB). Download backup includes your photos and files.

## Changing files
When you change any file, bump `VERSION` in `sw.js` so installed copies pick it up.
