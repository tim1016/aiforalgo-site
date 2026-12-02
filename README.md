# AIforAlgo – NextGen Data Solutions

Static landing page built from the *Data Science Solutions Catalogue* PDF.
Plain HTML, CSS and a little vanilla JS. No build step, no dependencies, no external requests
apart from the contact form.

```
index.html          page content (all copy comes from the catalogue)
assets/styles.css   design tokens and styles
assets/main.js      hero network animation, reveal-on-scroll, contact form
assets/favicon.svg  icon
```

## Preview locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Contact form

The form posts to [FormSubmit](https://formsubmit.co) and is delivered to `aiforalgo@gmail.com`.

**One-time activation:** after the site is live, submit the form once yourself. FormSubmit emails an
activation link to `aiforalgo@gmail.com`; click it. Until then enquiries are not delivered.
If a send ever fails, the page shows a pre-filled `mailto:` link so the lead is not lost.

To change the recipient, edit the address in `index.html` (form `action`) and `assets/main.js` (`TO`).

## Deploy

GitHub Pages, branch `main`, folder `/ (root)`.
