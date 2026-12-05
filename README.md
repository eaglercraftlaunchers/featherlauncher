# featherlauncher
FeatherLauncher, an Eaglercraft launcher

## Google sign-in (settings sync)

Signed-in players get their settings (home version, player name, profile picture, play mode and so on)
on every device where they sign in with the same Google account. Signed-out players keep everything in
their browser, like before. The Sign in button (Settings page) stays hidden until `js/account-config.js` is filled in.

It uses Firebase, which is free for this. Setup:

1. Go to <https://console.firebase.google.com>, sign in with Google, and click **Create a project**. Name it (for example `featherlauncher`). You can turn Google Analytics off.
2. In the project, click the **</>** (Web) icon to add a web app. Name it, skip Hosting, and click **Register app**. Copy the `firebaseConfig` block it shows.
3. Left menu: **Build → Authentication → Get started → Sign-in method → Google → Enable**, pick your support email, **Save**.
4. Same page, **Settings → Authorized domains → Add domain**: add `eaglercraftlaunchers.github.io` and `featherlauncher.vercel.app`.
5. Left menu: **Build → Firestore Database → Create database**. Pick a location near you, start in **production mode**.
6. In Firestore, open the **Rules** tab, replace everything with the contents of `firestore.rules` from this repo, and click **Publish**.
7. Paste the `firebaseConfig` values into `js/account-config.js` (replace `export default null;` with `export default { ...the values... };`).
