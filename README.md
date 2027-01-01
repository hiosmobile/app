# HiOSMobile

The app for The Highland Cafe™ Enterprises. It runs on the web, and you can install it on Android, iOS and desktop.

**[Open HiOSMobile](https://hiosmobile.github.io/app)**

To find out more, visit the [HiOSMobile website](https://hienterprises.github.io/#/hiosmobile/).

## What you can do

- Order from **HiCafe™**, visit **CafeFiesta**, and check in for **Breakfast**.
- Book a table, or a stay at one of our **weB&B** properties.
- Collect points, redeem offers and show your member pass with **HiRewards**.
- Arrange your home page with live tiles, and change the wallpaper and colours.

You'll need an internet connection and a HiAccount, which you can make in the app.

## Install it

Installing puts HiOSMobile with your other apps and opens it in its own window. There's nothing to download first.

### Android

1. Open [HiOSMobile](https://hiosmobile.github.io/app) in Chrome.
2. Tap the **⋮** menu, then **Add to Home screen** or **Install app**.
3. Follow the steps on screen.

### iPhone and iPad

1. Open [HiOSMobile](https://hiosmobile.github.io/app) in Safari.
2. Tap **Share**, then **Add to Home Screen**.
3. Tap **Add**.

### Computer

- **Chrome or Edge:** open [HiOSMobile](https://hiosmobile.github.io/app), then click the install icon in the address bar.
- **Safari on a Mac:** open it, then choose **File** > **Add to Dock**.

Menu names can differ a little between browser versions.

## Update it

Go to **Profile** > **Updates**. If there's a newer version, tap **Update now**. To see what has changed, go to **Profile** > **What's new**.

If Updates isn't in your Profile yet, close the app fully and open it again.

## Work on it

HiOSMobile is made with React, Vite and Firebase. You'll need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev
```

You'll also need a `.env` file with the Firebase and Blogger keys, which isn't kept in this repository:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_BLOGGER_API_KEY
VITE_ADMIN_DASHBOARD_EMAIL
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app on your computer |
| `npm test` | Runs the tests |
| `npm run build` | Builds the website into `dist` |
| `npm run deploy` | Builds the website and publishes it to GitHub Pages |

For a new release, change the version with `npm version <number> --no-git-tag-version`, and rewrite `src/features/settings/whatsNewItems.js`.

### Where things live

```
src/
  app/         start-up, page addresses, the nav bar and back bar
  design/      HiMaterial (its code is in parts/), themes and shared styles
  features/    one folder for each part of the app
    home/  ordering/  stays/  bookings/  rewards/  weather/
    profile/  settings/  help/  login/  admin/
    rota/      HiRota: unfinished, and has no page address yet
  shared/      things several features use, like Firebase, accounts and dates
  assets/      pictures, including old ones kept as a record
```

- Something for one feature goes in that feature's folder, with its styles and tests.
- It only moves to `shared/` when several features need it.
- Only files ending in `Db.js` talk to the database. [docs/database.md](docs/database.md) lists what they save.
- Build pages from `design/HiMaterial.jsx` and `design/FormKit.jsx`, and use the text and icon sizes in `design/styles/tokens.css`.
- Shared styles are in `design/styles/`. `design/style.css` loads them, and their order matters.
- Add a new page in `app/App.jsx`. If it has its own styles, list them in `app/pageStyles.js` too.

## Older projects

- [HiOSCore](https://github.com/thehighlandcafe/hioswebcore)
- [HiOSMobile for Android, in Java](https://github.com/aarjay123/harmony) (no longer updated)
- [HiOSMobile Web](https://github.com/thehighlandcafe/hiosmobileweb) (no longer updated)

Thank you for using HiOSMobile!
