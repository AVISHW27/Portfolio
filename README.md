# Ajay Vishwakarma – Portfolio

Live: https://avishw27.github.io/Portfolio/

A one-page portfolio built with [MkDocs Material](https://squidfunk.github.io/mkdocs-material/)
and published to GitHub Pages by GitHub Actions on every push to `main`.
Articles on SQL, Python, Spark and the rest live on [Medium](https://medium.com/@ajay.v0512).

## Update the portfolio (no setup needed)

Everything on the page comes from **one file: `docs/index.md`**. Open it on GitHub,
click the pencil icon, change the text and click **Commit changes**. The site updates in about a minute.

| I want to... | What to change in `docs/index.md` |
|---|---|
| Change my photo | Upload it to `docs/assets/` (**Add file → Upload files**), then set `photo: assets/your-photo.jpg` |
| Change name, tagline, intro | `name_first`, `name_last`, `tagline`, `intro` |
| Change the typing words | the list under `typing_roles` |
| Hide or change the "Open to opportunities" badge | `availability: show: false`, or change `text` |
| Add an email or a CV download button | fill `email:` or `cv:` under `links` (upload the CV PDF to `docs/assets/` first) |
| Change the number tiles | the list under `stats` |
| Add a skill | add the word inside the `items: [ ... ]` list of the right group |
| Add a new job | copy a whole `- company:` block and paste it at the top of `experience` |
| Add a role at the same company | copy one `- title:` block inside that company's `roles` |
| Add a client engagement | copy one `- name:` block under that role's `projects` |
| Add a project | copy one `- title:` block under `projects` (`type: personal` or `professional`) |
| Change the Medium section | `writing` (title, text, topics, link) |
| Add a certification or award | copy one block under `certifications` or `awards` (`status: In progress` shows amber) |

YAML rules: spaces, not tabs; keep the indentation; put text in quotes if it contains a colon `:`.
If the site doesn't update after a commit, open the **Actions** tab: a red cross usually means an
indentation mistake.

## Header buttons (LinkedIn, GitHub, Medium)

They come from `extra.social` in `mkdocs.yml`. The page itself uses the links under `links:` in `docs/index.md`.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
mkdocs serve                     # open http://127.0.0.1:8000
```

## How it's built

| File | What it does |
|---|---|
| `docs/index.md` | All content (YAML at the top) |
| `overrides/portfolio.html` | Page layout (reads the YAML) |
| `docs/stylesheets/portfolio.css` | Portfolio look; change `--pf-accent` at the top for another accent colour |
| `docs/stylesheets/extra.css` | Site theme, header buttons |
| `docs/javascripts/portfolio.js` | Typing effect, counters, reveal animation, project filter, active menu |
| `overrides/partials/header.html` | Header with LinkedIn / GitHub / Medium buttons |
| `overrides/.icons/custom/medium.svg` | Medium logo |
| `hooks/cache_bust.py` | Adds a version number to CSS/JS links so browsers never use stale files |
| `.github/workflows/deploy.yml` | Builds and deploys to GitHub Pages |

`requirements.txt` pins MkDocs below 2.0 on purpose: MkDocs 2.0 is not compatible with Material.
