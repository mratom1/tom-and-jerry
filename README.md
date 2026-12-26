# Dreamy Gallery

A responsive Next.js gallery built around the artwork in `public/images`. Each starter artwork has its own Burmese story, revealed in an animated story reader with favorite and download actions. Gallery items, stories, and favorites are stored in the browser, so CRUD changes stay on the current device and do not need a database or internet connection.

## Run locally

```bash
npm install
npm run dev
```

For production/offline testing:

```bash
npm run build
npm start
```

For GitHub Pages:

```bash
npm run build:pages
npm run deploy:pages
```

`build:pages` exports the site to `out/` with the `/tom-and-jerry` base path. To deploy with `gh-pages`, set the repository's Pages source to the `gh-pages` branch and its root directory. `deploy:pages` rebuilds and publishes `out/` to that branch.

Open the app once while online to install its service worker and cache the app shell and included artwork. Later visits can load the gallery offline. Images uploaded in Admin view are resized in the browser and saved with the gallery data in local storage.

## Routes, roles, and storage

- `/` is the user gallery. Users can browse, search, filter, save favorites, and download artwork; they have no add, edit, or delete controls.
- `/admin` is the separate gallery management page, protected by server-side HTTP Basic Authentication. Admins can add a unique Burmese story when uploading artwork and edit it later.
- Gallery data is browser-local; it does not sync across devices and can be cleared by clearing site data.

Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in an untracked `.env.local` file for local development, or configure them as environment variables on your hosting provider. `.env.example` shows the required variable names; never commit real credentials. Use a strong password and HTTPS when deploying publicly. GitHub Pages is static hosting and cannot run the server-side admin authentication proxy, so use a server-hosted deployment if `/admin` must be protected. The service worker does not cache `/admin`, so an administrator must be online to open or reopen that route; an already-open admin page can still save its local changes on-device.

Use the download icon on an artwork card to save its image to your device.
