---
tags: [Databricks, CI/CD]
---

# Databricks Asset Bundles (DABs)

!!! success "In one line"
    Asset Bundles are Databricks' **infrastructure-as-code + CI/CD** tool: jobs, pipelines, notebooks and cluster settings are defined in YAML, kept in Git, and deployed to any environment with one command.

!!! tip "Easy example"
    A bundle is like a tiffin box: code, job settings, schedule and cluster details packed together. Wherever you send it (dev or prod), the whole box arrives at once.

| Before DABs | Result |
|---|---|
| Jobs created by clicking in the UI | No version control |
| Dev → prod copied by hand | Mistakes, config drift |
| "Who changed prod?" | Nobody knows |

## Project structure

```text
my_project/
├── databricks.yml          ← main config
├── resources/
│   └── etl_job.yml         ← job / pipeline definition
└── src/
    └── bronze_to_silver.py ← PySpark code
```

```yaml
bundle:
  name: sales_pipeline
include:
  - resources/*.yml
targets:
  dev:
    mode: development      # resources get a [dev name] prefix, schedules paused
    default: true
    workspace:
      host: https://dev-workspace.cloud.databricks.com
  prod:
    mode: production
    workspace:
      host: https://prod-workspace.cloud.databricks.com
```

| Command | What it does |
|---|---|
| `databricks bundle validate -t dev` | Check the config |
| `databricks bundle deploy -t dev` | Deploy to dev |
| `databricks bundle run etl_job -t dev` | Run the job |
| `databricks bundle destroy -t dev` | Remove deployed resources |

## CI/CD with GitHub Actions

```mermaid
flowchart LR
    D["Developer push"] --> PR["Pull request"] --> GA["GitHub Actions<br/>validate + tests"]
    GA --> M["Merge to main"] --> P["bundle deploy -t prod<br/>(service principal)"]
```

!!! tip
    Deploy to prod with a **service principal**, never with a person's own token.

## DABs vs Terraform

!!! tip "Easy example"
    Terraform **builds the house** (walls, power, water). DABs **arrange the furniture** (things that change every day). You need both.

| | Terraform | DABs |
|---|---|---|
| Manages | Platform: workspaces, Unity Catalog, permissions, networking, storage | Application: jobs, pipelines, notebooks, code |
| Used by | Platform / DevOps team | Data engineers |
| Changes | Now and then | Every sprint |
| Scope | Multi-cloud + Databricks | Databricks only |
| Language | HCL (`.tf`) | YAML (`databricks.yml`) |
| State | State file (S3 / Blob) | Tracked by Databricks |

!!! warning "Trap"
    "DABs replace Terraform" is wrong. They work together: Terraform sets up the platform, DABs deploy jobs and code on it.

??? quote "Interview line"
    "I used Databricks Asset Bundles with GitHub Actions. All jobs and pipelines were defined as code in databricks.yml, with dev and prod targets. Pull requests ran bundle validate and tests, and after merging to main a service principal deployed to prod. That removed manual UI changes and every environment was deployed from the same code."
