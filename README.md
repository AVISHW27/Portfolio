# Data Engineering Concepts

Interview answers and notes, built with [MkDocs Material](https://squidfunk.github.io/mkdocs-material/)
and published on GitHub Pages.

## Easiest way to update: directly on GitHub (no setup)

1. Open the page on the live site and click the **pencil icon** at the top right of the page.
   It opens that file on GitHub in edit mode.
2. Change the text and click **Commit changes**.
3. Wait about 1 minute. GitHub Actions rebuilds the site automatically.

To add a **new** file on GitHub: open the folder (e.g. `docs/sql/`) → **Add file → Create new file**,
paste the content of `templates/answer-template.md`, then add one line for it in `mkdocs.yml`.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
mkdocs serve                     # open http://127.0.0.1:8000
```

The page reloads automatically every time you save a file.

## Publish on GitHub Pages (one-time setup)

1. Create a **public** repo on GitHub named `Portfolio`.
2. Push this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial site"
   git branch -M main
   git remote add origin https://github.com/AVISHW27/Portfolio.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Open the **Actions** tab and wait for the green tick. The site will be live at
   `https://avishw27.github.io/Portfolio/`.

After that, every `git push` to `main` updates the site.

## Site structure

```text
docs/
├── index.md                     ← homepage = portfolio (edit the YAML at the top)
├── sql/                         ← one folder per menu topic
│   ├── index.md                 ← topic overview page
│   ├── interview-questions/     ← Q&A pages
│   │   ├── index.md             ← list of question pages
│   │   └── joins.md ...
│   └── concepts/                ← explanation pages
│       ├── index.md
│       └── query-execution-order.md ...
├── python/  pyspark/  databricks/  data-modeling/  dbt/
├── airflow/  cloud/  system-design/  fundamentals/
└── assets/                      ← photo, logo, images, CV
```

## Add a new answer

1. Copy `templates/answer-template.md` into the right folder:
   `docs/<topic>/interview-questions/` for a question, `docs/<topic>/concepts/` for a concept
   (e.g. `docs/sql/interview-questions/pivoting.md`).
2. Add one line in `mkdocs.yml` under that topic's **Interview Questions** or **Concepts**, e.g.
   `- Pivoting: sql/interview-questions/pivoting.md`.
3. Add it to the list in that folder's `index.md`.

## Add a diagram (hand-drawn, Excalidraw style)

Write a normal Mermaid block in any page. The hook in `hooks/handdrawn_diagrams.py` makes it
hand-drawn automatically, in the site's coral colours, with a handwritten font:

````markdown
```mermaid
flowchart LR
    A[Source] --> B[Bronze] --> C[Silver] --> D[Gold]
```
````

Useful shapes: `A[box]`, `B[(database)]`, `C{decision}`, `D([rounded])`, arrows with text `A -->|CDC| B`,
line breaks `A["line 1<br/>line 2"]`, groups `subgraph Name ... end`, and `mindmap` diagrams.
Try a diagram live at https://mermaid.live before pasting it.

The boxes get a solid background because the site loads its own Mermaid copy,
`docs/javascripts/vendor/mermaid.min.js` (version 11.17.2 with one change: hand-drawn fill is
solid instead of hatched). `hooks/local_mermaid.py` adds it only to pages that have diagrams.

## Add a new topic to the top menu

The top menu (with dropdowns) is built automatically from `nav:` in `mkdocs.yml`.
Every topic becomes a top menu item, its groups and pages become the dropdown, and when you
open a topic the left sidebar shows only that topic.

1. Create `docs/kafka/index.md`, `docs/kafka/interview-questions/index.md` and `docs/kafka/concepts/index.md`
   (copy them from the `sql` folder and change the text).
2. Add it to `nav` in `mkdocs.yml`:
   ```yaml
   - Kafka:
       - kafka/index.md
       - Interview Questions:
           - kafka/interview-questions/index.md
           - Consumer Groups: kafka/interview-questions/consumer-groups.md
       - Concepts:
           - kafka/concepts/index.md
           - Topics and Partitions: kafka/concepts/topics-partitions.md
   ```
3. Add a card for it under `notes:` in `docs/index.md` so it shows on the homepage.

The menu has room for about 11 items on a laptop screen. On phones and tablets it is replaced by
the normal hamburger menu.

## Update the portfolio

The homepage (your portfolio) is built from **one file**: `docs/index.md`.
Everything is in the block at the top of that file (between the two `---` lines), with comments.

| I want to... | What to change in `docs/index.md` |
|---|---|
| Change my photo | Upload the photo to `docs/assets/` (GitHub: open the folder → **Add file → Upload files**), then set `photo: assets/your-photo.jpg` |
| Change name, tagline, intro | `name_first`, `name_last`, `tagline`, `intro` |
| Change the typing words | the list under `typing_roles` |
| Hide or change the green badge | `availability: show: false` or change `text` |
| Add email or a CV download button | fill `email:` or `cv:` under `links` (upload the CV PDF to `docs/assets/` first) |
| Change the number tiles | the list under `stats` |
| Add a skill | add the word inside the `items: [ ... ]` list of the right group |
| Add a job | copy one `- role:` block under `experience` and paste it at the top |
| Add a project | copy one `- title:` block under `projects` (`type: personal` or `professional`) |
| Add or change a Notes card | copy one `- title:` block under `notes` (`link` = the topic folder, e.g. `kafka/`) |
| Add a certification | copy one `- name:` block under `certifications`; change `status` to `Certified` when done |

YAML rules: use spaces (not tabs), keep the indentation, and put text in quotes if it contains a colon `:`.
If the site does not update after a commit, open the **Actions** tab: a red cross usually means a YAML indentation mistake.

Advanced: the page layout is in `overrides/portfolio.html`, colors in `docs/stylesheets/portfolio.css`
(change `--pf-accent` at the top), and animations in `docs/javascripts/portfolio.js`.

## Customise the look

| What | Where |
|---|---|
| Brand colors | top of `docs/stylesheets/extra.css` (`--brand`, `--brand-accent`) |
| Logo / favicon | replace `docs/assets/logo.svg` |
| Homepage | `docs/index.md` |
| Images | put them in `docs/assets/` and use `![Alt text](../assets/my-image.png)` |
| Fonts | `theme.font` in `mkdocs.yml` |

Keep images compressed (WebP or small PNG), because text pages are tiny and images
take most of the space.

## Formatting cheat sheet

| Want | Write |
|---|---|
| Green answer box | `!!! success "Short answer"` |
| Collapsible Q&A | `??? question "Question?"` |
| Tip / warning box | `!!! tip` / `!!! warning` |
| SQL and PySpark tabs | `=== "SQL"` then `=== "PySpark"` |
| Diagram | a ```` ```mermaid ```` code block |
| Difficulty badge | `<span class="badge hard">Hard</span>` |
