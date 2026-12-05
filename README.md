# FeatherLauncher

**Every Eaglercraft version in one launcher.** Pick any version, from the newest update back to Indev, and play it straight in your browser. No downloads, no installs. It works on Chromebooks, phones and pretty much anything that has a browser.

**Play now:** [eaglercraftlaunchers.github.io/featherlauncher](https://eaglercraftlaunchers.github.io/featherlauncher) · [featherlauncher.vercel.app](https://featherlauncher.vercel.app)

![FeatherLauncher home page](screenshots/home.png)

## Features

- **18 versions, 22 builds.** Includes Eaglercraft 26.3, 26.2, EaglercraftX 1.8.8, 1.12.2, 1.5.2, Beta 1.7.3, Beta 1.3, Alpha 1.2.6, Indev, Bedrock and modpacks.
- **Clients** like Astra, Chromium, Resent, Tuff, Shadow, Precision and EaglerForge.
- **Runs inside the launcher.** Most versions are hosted right here. The rest open on eaglercraft.com or on the client's own site.
- **WASM or JS.** WASM is faster on recent Chrome, Edge and Firefox. JS works on more browsers.
- **Servers page.** Shows the top Eaglercraft servers, ranked live by player count, with a one-click Join that asks which version to join with.
- **Google sign-in.** Sign in and your settings (player name, profile picture, Home version and more) follow you to every device where you sign in.
- **Your profile.** Set a player name and a profile picture, and pick which version Play Now launches.

![All versions](screenshots/versions.png)

![Servers](screenshots/servers.png)

## How it's built

FeatherLauncher is a plain static website (HTML, CSS and JavaScript), with no build step.

| Path | What's there |
| --- | --- |
| `index.html`, `versions.html`, `client.html`, `servers.html`, `settings.html`, `about.html`, `play.html` | The pages |
| `js/clients.js` | The list of versions, clients and builds |
| `js/launcher.js` | Shared sidebar, top bar, background and settings |
| `js/account.js`, `js/account-config.js` | Google sign-in, settings sync and page view counting (Firebase) |
| `clients/` | The game files the launcher hosts itself |
| `api/tes.js` | Vercel function that fetches the live server rankings |
| `data/servers.json` | Backup server list, refreshed by a GitHub Action |

To run it locally, serve the folder with any static server (for example `npx serve .`) and open it in your browser.

## Google sign-in setup

Sign-in uses Firebase, which is free for this. The steps are below. The Sign in button stays hidden until `js/account-config.js` is filled in.

1. Go to <https://console.firebase.google.com> and create a project. Keep Google Analytics on if you want page view counts.
2. Add a web app (the **</>** icon) and copy its `firebaseConfig` values into `js/account-config.js`.
3. Go to **Authentication → Sign-in method** and turn on **Google**. Under **Settings → Authorized domains**, add `eaglercraftlaunchers.github.io` and `featherlauncher.vercel.app`.
4. Go to **Firestore Database** and create a database in production mode. Then paste `firestore.rules` into its **Rules** tab and click **Publish**.

---

FeatherLauncher is a fan-made project. It isn't affiliated with Mojang or Microsoft.
