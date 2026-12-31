# FeatherLauncher

**Every Eaglercraft version in one launcher.** Pick any version, from the newest update back to Indev, and play it straight in your browser. No downloads, no installs. It works on Chromebooks, laptops, computers anything that has a browser.

**Play now:** [featherlauncher.pages.dev](https://featherlauncher.pages.dev) · [eaglercraftlaunchers.github.io/featherlauncher](https://eaglercraftlaunchers.github.io/featherlauncher)

![FeatherLauncher home page](screenshots/home.png)

## Features

- **45 versions, 89 builds.** Includes Eaglercraft 26.4, 26.3, 26.2, 1.21.11, 1.20.6, 1.19.4, 1.18.2, 1.16.5, 1.12.2, EaglercraftX 1.8.8, 1.7.10, 1.5.2, 1.0, every Beta and Alpha from Beta 1.9 down, Indev, Classic, Pre-Classic, Bedrock and modpacks.
- **Clients** like Astra, Chromium, Resent, Tuff, Shadow and EaglerForge.
- **Modpacks.** The Modpacks list on the Versions page has Official modpacks (the seven Eagler Modpacks for 1.6.4) and Unofficial modpacks, like Aero 1.21.1 with Create Aeronautics.
- **Runs inside the launcher.** Most versions are hosted right here. The rest open on eaglercraft.com or on the client's own site.
- **WASM or JS.** WASM is faster on recent Chrome, Edge and Firefox. JS works on more browsers.
- **Servers page.** Shows the top Eaglercraft servers, ranked live by player count, with a one-click Join that asks which version to join with.
- **Google sign-in.** Sign in and your settings (player name, profile picture, Home version and more) follow you to every device where you sign in.
- **Phones and tablets.** The launcher fits small screens, with a bottom bar on phones and bigger buttons on tablets. While playing on a touch screen, on-screen controls (`js/touchplay.js`) give a move stick, drag to look, tap to hit, hold to break, plus jump, sneak, place, inventory, chat, hotbar and a keyboard button for typing. Versions with their own touch controls (EaglercraftX 1.8.8, 1.12.2, 26.x) start with them off, and the Touch button under the game turns them on or off for each version.
- **Install as an app.** Install app (top bar) adds FeatherLauncher to your device as an app that opens in its own window. Versions you've played are saved and work offline (`manifest.webmanifest`, `sw.js`).
- **Pinned and recently played.** Star any version or server to pin it to Home, next to the games you played last (synced when signed in).
- **Soap bubble buttons.** Every button is a soap bubble that drifts and jiggles (`js/soap.js`), drawn with Bubble UI from reactdrops.dev (`js/soap-bubble.js`, its license is in the file). Performance mode, or a device with no graphics chip, gets the normal buttons.
- **Search everything.** Press Ctrl K (or the search button in the sidebar) to find versions, clients, servers, mods and pages.
- **What's new.** A short changelog pops up once after each update. Add entries at the top of `NEWS` in `js/extras.js`.
- **Report a problem.** On a client's page, while playing, or from About. Sends an anonymous report (no account) to Firestore `reports`, read in the Firebase console; falls back to a pre-filled GitHub issue.
- **Suggestions.** The Suggestions button at the top of every page (also in Search, About and the report window) sends an idea with no account. Saved with the problem reports and shown on their own Suggestions tab on the admin page.
- **Cloud world backups.** The Worlds page finds the singleplayer worlds of every client that runs inside the launcher, and backs them up to the player's own Google Drive (a hidden app folder, `drive.appdata`), or to a `.flworld` file. Restore on any device. Needs the Google Drive API turned on and the `drive.appdata` scope on the OAuth consent screen (see `js/worlds-cloud.js`).
- **Chat with friends.** On the Friends page, friends who added each other can chat (`js/chat.js`). Bad words, links, emails and phone numbers are hidden (`js/chatfilter.js`, `LINKS` turns links back on). Players can report or block from the ··· menu in a chat. Only the two people in a chat can read it (`firestore.rules`), and a red dot on the Friends button shows new messages.
- **Admin page.** `admin.html` (not in the menu) is laid out like eaglercraft.com/admin: a sidebar and an Overview with open reports, stat tiles, a reports-per-day chart, the most played versions and recent admin actions. It also has chat reports with the reported chat, problem reports, chat bans, plays by version, and an audit log (`audit` in Firestore) of every ban, unban, "mark done" and delete. The Accounts section counts the accounts used on Feather and on Nexus, which share one Firebase project. An account used on both counts in each and once in the total. It reads `signups` (`recordSignup` in `js/account.js`) and the `app`, `feather` and `nexus` marks on `users/<uid>`. It only opens for an account with a document `admins/<account ID>` in Firestore, made by hand in the Firebase console; the page shows your account ID.
- **Your profile.** Set a player name and a profile picture, and pick which version Play Now launches.

![All versions](screenshots/versions.png)

![Servers](screenshots/servers.png)

## What's on the site

- **Home.** A big Play Now button that launches your favorite version, plus your stats and the busiest servers right now.
- **Versions.** Every version and client as a card. Search them, filter by Java, Bedrock or Modded, sort them, and pick WASM or JS before you launch.
- **Servers.** Top Eaglercraft servers ranked live by players. Hit Join and pick which version to join with.
- **Settings.** Sign in with Google, set your player name and profile picture, pick your Home version, and choose whether games open in a new tab or inside the launcher.
- **About.** Help with blank screens, offline downloads, and where your singleplayer worlds are saved.

---

FeatherLauncher is a fan-made project. It isn't affiliated with Mojang or Microsoft.

## Hosting

The site runs on **Cloudflare Pages** at featherlauncher.pages.dev, built from `main`. A Cloudflare Worker copy (featherlauncher.eaglercraftlaunchers.workers.dev) builds from the same branch and sends visitors to Pages. Either setup works:

- **Workers** (Create application > Import a repository): build command `node scripts/cf-build.mjs`, deploy command `npx wrangler deploy`. Settings are in `wrangler.jsonc`, and `worker/index.js` runs for anything that isn't a file in `dist/`.
- **Pages**: build command `node scripts/cf-build.mjs`, build output directory `dist`. `functions/[[path]].js` runs for the paths in `dist/_routes.json`.
- Cloudflare won't take a single file over 25 MiB. The build leaves those game files out and streams them (`worker/handler.js`) from this repo's GitHub Pages copy, so they still load from the site's own address. A new big client needs nothing extra.
- `worker/handler.js` also handles the Servers list (`/api/tes`), Google sign-in (`/__/auth/`) and Bedrock's network server. `_headers` sets Bedrock's isolation headers.
- `vercel.json` and `api/` are kept for the old Vercel copy. `js/move.js` sends new visitors on the old addresses to the new one.
