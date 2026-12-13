# FORGE — Robotics & Autonomous Systems Club

A complete, dependency-free website for a student engineering club. Three files, no build
step, no internet connection required.

## Open it

Double-click `index.html`, or drag it into any browser. That's it.

If you'd rather serve it (useful when testing on a phone over your network):

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy it (free, no build step)

Every path in the site is relative, so it works from a subfolder such as
`username.github.io/forge-club/` with no changes.

**GitHub Pages — browser only, no git installed**

1. Create a public repo, e.g. `forge-club`.
2. On the empty repo page click **uploading an existing file** and drag in
   `index.html`, `styles.css`, `script.js`, `404.html`, `README.md` and `.nojekyll`
   (files must sit at the repo root, not inside a folder).
3. Commit, then go to **Settings → Pages**.
4. Under *Build and deployment* set Source = **Deploy from a branch**,
   Branch = **main**, folder = **/ (root)**, and save.
5. After a minute the site is live at `https://<username>.github.io/forge-club/`.

`.nojekyll` stops GitHub from running Jekyll over the files; `404.html` is picked up
automatically as the not-found page.

**Netlify Drop / Cloudflare Pages — drag and drop**

Drag the `forge-robotics-club` folder (or the zip of its contents) onto
[app.netlify.com/drop](https://app.netlify.com/drop) for an instant URL, or use
Cloudflare Pages → *Upload assets*. No build command, no output directory.

**With git, if you have it**

```bash
cd forge-robotics-club
git init && git add -A && git commit -m "FORGE club site"
git branch -M main
git remote add origin https://github.com/<username>/forge-club.git
git push -u origin main
```

## What's inside

| File | Purpose |
| --- | --- |
| `index.html` | All content and inline SVG artwork |
| `styles.css` | Design tokens, layout, responsive rules |
| `script.js` | Nav, scroll reveal, event filter, countdown, form validation |

Sections: hero + stats → about/tracks → projects → events → committee → sponsors →
join form → footer.

## Making it yours

**Name, university, copy** — search `index.html` for `FORGE`, `Meridian` and `Lab 3.14`.
The footer address and email addresses are good places to start.

**Colours and type** — everything lives in the `:root` block at the top of `styles.css`:

```css
--paper: #f2efe6;    /* background */
--ink:   #14160f;    /* text, dark sections */
--accent: #e8431a;   /* graphics, large type */
```

`--accent-ink` and `--accent-light` are darker/lighter versions of the accent used for
small text so it stays readable on both backgrounds. Update all four together.

**Events** — the list is plain HTML in `#event-list`; each `<li>` has a `data-cat` of
`workshop`, `comp` or `social` that drives the filter buttons. The "next up" card and
countdown read from `NEXT_EVENT` in `script.js` — update that date and you're done.

**The join form** validates on the client and shows a success panel; it does not send
anything. To collect applications, point the `<form>` at your endpoint (Formspree,
Netlify Forms, a Google Form) and remove the `e.preventDefault()` line in `script.js`.

## Notes

- Responsive down to 320 px, keyboard navigable, visible focus states, and the whole
  page honours `prefers-reduced-motion`.
- No web fonts, trackers or external requests — the site works offline and loads instantly.
- The four project images are hand-drawn SVGs. Swap in photos by replacing the `<svg>`
  inside each `.project-art` with an `<img>` (use `aspect-ratio: 16 / 10; object-fit: cover`).
