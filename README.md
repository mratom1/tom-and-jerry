# Dreamy Gallery

A responsive Next.js gallery built around the artwork in `public/images`. Gallery items and favorites are stored in the browser, so CRUD changes stay on the current device and do not need a database or internet connection.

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

Open the app once while online to install its service worker and cache the app shell and included artwork. Later visits can load the gallery offline. Images uploaded in Admin view are resized in the browser and saved with the gallery data in local storage.

## Routes, roles, and storage

- `/` is the user gallery. Users can browse, search, filter, save favorites, and download artwork; they have no add, edit, or delete controls.
- `/admin` is the separate gallery management page. Admins can add, edit, and remove artwork.
- Gallery data is browser-local; it does not sync across devices and can be cleared by clearing site data.

The admin route is separated in the UI, but this offline, browser-local demo does not authenticate administrators. Anyone who can access `/admin` can use its management controls. Add server-side authentication and authorization before using it as a public production admin system.

Use the download icon on an artwork card to save its image to your device.
