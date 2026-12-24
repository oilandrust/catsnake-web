# CatSnake website

Public landing page for CatSnake. It hosts the browser build and points Android and Windows downloads at GitHub Releases.

## Local preview

```bash
node serve-local.js
```

Open `http://localhost:4173`.

Local copies of the APK and Windows zip can sit in `downloads/`. Those files stay out of git because they are larger than GitHub's file limit.

## Publish

1. Push this folder to the public repo `oilandrust/catsnake-web`.
2. Enable GitHub Pages from the `master` branch root.
3. Create a GitHub Release and upload:
   - `CatSnake-Android.apk`
   - `CatSnake-Windows.zip`
4. Put an uncompressed WebGL build in `play/` so the iframe can run on GitHub Pages. GitHub Pages cannot send the `Content-Encoding: br` headers that the Brotli Unity files need.

The live site is `https://oilandrust.github.io/catsnake-web/`.
