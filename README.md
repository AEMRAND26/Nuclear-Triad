# The Nuclear Triad: An Animated Explainer

An interactive, animated web page that explains the **nuclear triad**: land-based ICBMs, ballistic missile submarines and strategic bombers. It covers what each leg contributes, its trade-offs, and why some states keep all three.

It is plain HTML, CSS and JavaScript, with **no build step and no dependencies**.

## Features

- **Animated SVG scene.** A bomber flies a racetrack orbit with a contrail, a submarine patrols with sonar pings, a silo cutaway opens, and command-and-control links pulse out to each leg.
- **Tabs and a clickable scene.** Pick Overview, Land, Sea or Air from the tabs, or click that part of the scene.
- **Auto tour** that cycles through the four views.
- **Comparison table** of commonly cited traits for each leg.
- **Accessible.** Keyboard navigation (`1`–`4`, `←` `→`, Enter/Space on scene elements), ARIA tabs, a live-region panel, and support for `prefers-reduced-motion` (motion starts paused).
- **Responsive** on phones, tablets and desktops.

## Project structure

```
nuclear-triad-explainer/
├── index.html          # Page markup and the SVG scene
├── css/
│   └── styles.css      # Theme, layout and animation styles
├── js/
│   └── main.js         # Content, animation loop and interactions
├── assets/
│   └── favicon.svg
├── .gitignore
├── LICENSE
└── README.md
```

## Run locally

Open `index.html` in any modern browser. If you would rather use a local server:

```bash
# Python 3
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

1. Create a new repository, for example `nuclear-triad-explainer`, and push these files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: nuclear triad explainer"
   git branch -M main
   git remote add origin https://github.com/<your-username>/nuclear-triad-explainer.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, and save.
4. After a minute or so the site is live at `https://<your-username>.github.io/nuclear-triad-explainer/`.

## Customising

- **Text content:** edit the `LEGS` object at the top of `js/main.js`.
- **Colours:** change the CSS variables in `:root` in `css/styles.css` (`--land`, `--sea`, `--air`, `--cmd`).
- **Animation speed:** tweak the multipliers in `bomberPos()`, `subPos()` and `render()` in `js/main.js`.
- **Tour interval:** change `6500` (milliseconds) in `startTour()`.

## Disclaimer

This is an educational overview based on general public knowledge. It is simplified for clarity and is not an authoritative or current order of battle.

## License

[MIT](LICENSE)
