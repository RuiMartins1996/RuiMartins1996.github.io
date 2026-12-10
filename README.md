# Personal website

Source for [ruimartins1996.github.io](https://ruimartins1996.github.io), built with the [al-folio](https://github.com/alshedivat/al-folio) Jekyll theme (MIT licensed).

## Where to edit things

| What | File |
| --- | --- |
| Name, site title, description | `_config.yml` |
| Home page bio | `_pages/about.md` |
| Profile photo | `assets/img/prof_pic.jpeg` |
| Social links | `_data/socials.yml` |
| Blog posts | `_posts/YYYY-MM-DD-title.md` |
| Projects | `_projects/` |
| Publications | `_bibliography/papers.bib` |
| CV | `_data/cv.yml` |
| Which pages appear in the menu | `nav: true/false` at the top of each file in `_pages/` |

More detail is in [`docs/`](docs/) (start with `docs/QUICKSTART.md` and `docs/CUSTOMIZE.md`).

## Deployment

Every push to `main` runs the **Deploy site** GitHub Action, which builds the site and publishes it to the `gh-pages` branch. GitHub Pages serves the site from `gh-pages` (Settings → Pages). Don't edit `gh-pages` by hand.
