# SoraCredit website

Marketing site for SoraCredit, credit for Africa's saving groups. A [Vite](https://vite.dev) project with plain HTML, CSS and JavaScript.

- `index.html`: the page's content
- `src/style.css`, `src/main.js`: styling and animation
- `public/`: files served as they are (images, `CNAME`, `robots.txt`, `sitemap.xml`)

## Develop

Needs Node 20.19+ or 22.12+.

```sh
npm install
npm run dev       # local server
npm run build     # writes dist/
npm run preview   # serves dist/
```

## Deploying

Hosted on GitHub Pages at https://soracredit.app/. The site now has to be built before it can be served, so **before this is merged into `main`**, a repository admin needs to:

1. Move `docs/deploy-pages.yml` to `.github/workflows/deploy-pages.yml`.
2. In Settings → Pages, set **Source** to **GitHub Actions**.

Merging without both steps would serve the unbuilt source and break the live site. After that, every push to `main` builds and deploys.
