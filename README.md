# Walid Ahmed — 3D Portfolio

Source code for https://walidahmed90.github.io/walid-portfolio/

- **WalidOS** (`index.html`): the main page, a 3D phone running a portfolio "OS".
- **Developer's Desk** (`desk.html`): a 3D developer room. It is hidden: no link from WalidOS, not in the sitemap, `noindex`. Reachable at `/desk.html`. To show its nav link again, set `SHOW_DESK_LINK = true` in `src/App.jsx`.

Built with React, Vite, three.js and @react-three/fiber. All portfolio content lives in `src/data/portfolio.js`.

## Branches

- `source`: this code.
- `main`: the built site that GitHub Pages serves. Don't edit it by hand.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

```bash
npm run build
git clone https://github.com/WalidAhmed90/walid-portfolio.git /tmp/walid-site
cd /tmp/walid-site
find . -mindepth 1 -maxdepth 1 ! -name .git ! -name 'Walid Ahmed Resume 2025.pdf' -exec rm -rf {} +
cp -R ~/StudioProjects/Walid-Ahmed-portfolio/dist/. . && touch .nojekyll
git add -A && git commit -m "Update site" && git push origin main
```

Keep `Walid Ahmed Resume 2025.pdf` on `main`: the "Download resume" button links to it.
