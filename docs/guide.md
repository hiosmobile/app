# Working on HiOSMobile

The [README](../README.md#where-things-live) shows where everything lives. This is how to change it.

## Making a change

1. Start a branch from `main`: `git switch main`, `git pull`, then `git switch -c my-change`.
2. Make the change, with `npm run dev` running to see it.
3. Run `npm run lint` and `npm test`.
4. Commit, push, and open a pull request.
5. GitHub runs the same checks, and tries a build. Merge when they're green.

Merging doesn't publish anything.

## House rules

- Something for one feature goes in that feature's folder, with its styles and tests. It only moves to `shared/` when several features need it.
- Only files ending in `Db.js` talk to the database. If you save something new, add it to [database.md](database.md), and check that [firestore.rules](firestore.rules) allows it.
- Build pages from `design/HiMaterial.jsx` and `design/FormKit.jsx`.
- Use the text and icon sizes in `design/styles/tokens.css`, not new ones.
- After using a new icon, run `npm run icons`. It rebuilds the small icon font, and the tests fail if one is missing.
- Keep the list in `design/style.css` in order. Later files override earlier ones.
- Check new pages in high contrast, and with glass turned off.

## Adding a page

1. Make the page in its feature's folder.
2. In `app/App.jsx`, add it to the `lazyPage` list, then give it a `<Route>`. Wrap it in `TopBarWrapper` for a back bar.
3. If it has its own styles, list them in `app/pageStyles.js`.

## Adding a home page tile

For a small tile that opens a page:

1. Add it to `WIDGET_REGISTRY` in `features/home/homeLayout.js`, with `tileOnly: true`. To give it to new people too, add it to `DEFAULT_WIDGETS`.
2. Add its icon and title to `PIN_TILES` in `liveTiles/MetroLiveTiles.jsx`.
3. Add its name to `TILE_NAMES` in `liveTiles/LiveTileBoard.jsx`, for screen readers.

For one that shows something, leave out `tileOnly` and `PIN_TILES`. Draw its tile in `MetroLiveTiles.jsx`, make its card in `widgets/`, and add the card to `cards/CardContent.jsx`.

## Tests

Tests sit next to what they test, and end in `.test.js`.

Some compare against a saved copy, in a `__snapshots__` folder. If one fails, check the difference first. If you meant to change it, run `npx vitest run -u` to save the new version.

## Publishing

1. Change the version: `npm version 2.4.0 --no-git-tag-version`.
2. Rewrite `features/settings/whatsNewItems.js`.
3. Merge it into `main`, then run `npm run deploy` from `main`.
4. Open the [live app](https://hiosmobile.github.io/app) and check it.

`npm run deploy` publishes whatever is on your computer, so make sure it's up to date first.

## Android's bars

- The status bar matches the top of the wallpaper by itself. See `design/systemBar.js`. A new wallpaper needs its small copy in `public/assets/backgrounds/small/`.
- A full-screen page with its own colour needs `useCoverBar`, like `features/rewards/MemberPass.jsx`.
- The bottom bar can only be one colour for the whole app: `theme_color` in `public/manifest.json`. Keep it the same as `background_color`, so the opening screen has no seams.

## How updates reach people

The app is saved on each device by `app/offline/worker.js`, so it opens quickly and works offline. After you publish, people still see the old version the first time they open it. The new one downloads behind it, and opens once the app has been fully closed, or straight away with **Update now** on the Updates page.

It only runs in the built app, not with `npm run dev`.
