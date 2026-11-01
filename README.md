# Focusflow Media Works — DIT website

Static one-page site for a DIT (Digital Imaging Technician) / data management studio. No build step.

```
index.html          page markup and copy
css/styles.css      all styling (colours are tokens at the top)
js/site-config.js   company details: edit this to rebrand
js/main.js          fills in config, projects, nav, tabs, form
```

## Rebranding

Open `js/site-config.js` and change the name, contact details, stats, social links and projects.
Everything on the page marked `data-field` updates from there.
To use real posters, put images in an `images/` folder and set `poster: "images/film.jpg"`.

Brand colour: change `--accent` in `css/styles.css`.
Fonts (Manrope, Instrument Serif, JetBrains Mono) are loaded from Google Fonts in `index.html`.

## Animations

All motion is vanilla CSS/JS — no libraries. The preloader, split-text headings, count-up stats,
sticky service stack, waveform monitor, custom cursor and magnetic buttons are all in `js/main.js`
and switch off automatically when the visitor has *Reduce motion* enabled.

## Preview locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Contact form

There's no backend yet, so submitting opens the visitor's email app with the enquiry filled in.
To receive enquiries directly, connect the form to a service like Formspree or your own endpoint (see the comment in `js/main.js`).

## Deploy

Upload the folder to any static host (Netlify, Vercel, GitHub Pages, cPanel hosting).
