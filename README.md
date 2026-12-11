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

1. Create a **public** repo on GitHub named `Data_Engineering_Concept`.
2. Push this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial site"
   git branch -M main
   git remote add origin https://github.com/AVISHW27/Data_Engineering_Concept.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Open the **Actions** tab and wait for the green tick. The site will be live at
   `https://avishw27.github.io/Data_Engineering_Concept/`.

After that, every `git push` to `main` updates the site.

## Add a new answer

1. Copy `templates/answer-template.md` into the right folder, e.g. `docs/sql/joins.md`.
2. Add one line in `mkdocs.yml` under `nav`, e.g. `- Joins: sql/joins.md`.
3. Add a row in that section's `index.md` table.
4. `git add . && git commit -m "Add joins" && git push`

## Add a new topic to the top menu

The top menu (with dropdowns) is built automatically from `nav:` in `mkdocs.yml`.
Every section becomes a top menu item and its pages become the dropdown.
The **Portfolio** section is the only one shown in the left sidebar.

1. Create a folder, e.g. `docs/kafka/`, with an `index.md`.
2. Add it to `nav` in `mkdocs.yml` (anywhere above `Portfolio`):
   ```yaml
   - Kafka:
       - kafka/index.md
       - Topics and Partitions: kafka/topics-partitions.md
   ```
3. Want a sub-group inside a dropdown? Nest one more level:
   ```yaml
   - SQL:
       - sql/index.md
       - Window Functions: sql/window-functions.md
       - Joins:
           - Inner vs Outer: sql/joins-inner-outer.md
           - Anti Joins: sql/anti-joins.md
   ```

On phones and tablets the top menu is replaced by the normal hamburger menu, which shows everything.

## Update the portfolio

All portfolio pages are in `docs/portfolio/`. Each file has a comment at the top that explains what to copy.

| I want to... | Edit this file | What to do |
|---|---|---|
| Change my photo | `docs/assets/` + `docs/portfolio/index.md` | Upload `profile.jpg` to `docs/assets/`, then change `profile.svg` to `profile.jpg` |
| Change intro, skills or numbers | `docs/portfolio/index.md` | Edit the text; copy a `<span class="chip">...</span>` for a new skill |
| Add a new job | `docs/portfolio/experience.md` | Copy one `<div class="tl-item" markdown>` ... `</div>` block to the top |
| Add a project | `docs/portfolio/projects.md` | Copy one card (from `-   :material-...` to its link), keep the 4-space indentation |
| Add a certification | `docs/portfolio/certifications.md` | Copy one card and change it |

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
