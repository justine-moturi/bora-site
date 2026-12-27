# SoraCredit website

Marketing site for SoraCredit (formerly Bora), credit for Africa's saving groups. Plain static HTML: `index.html` plus `assets/` (WebP images, the self-hosted Manrope font). All CSS is inlined in `index.html`, so the page needs no stylesheet downloads.

## Deploying

Hosted on GitHub Pages at https://soracredit.app/ (custom domain; DNS at Squarespace). There is one environment: every commit pushed to `main` deploys to the live site within a minute or two.

```sh
git add -A
git commit -m "Describe the change"
git push
```

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Rebuilding from the working copy

The page is edited in the working copy (`Bora — Microlending for Kenya's women's groups.html` in its `_files` folder), then rebuilt into this repo:

```sh
python3 tools/build_site.py "<path to the _files folder>" .
```

The script strips the Lovable scripts and badge, swaps the contact form for an "Email us" button, rewrites asset paths to `assets/`, copies only the assets the page uses, and deletes assets it no longer uses. The brand logo files (`soracredit-logo.png`, `soracredit-logo-white.png`, `soracredit-mark.png`, `soracredit-wordmark.png`, `soracredit-icon.png`) and `social-preview.jpg` are always kept, since emails, the app and link previews may point at them.
