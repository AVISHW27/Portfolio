---
# =====================================================================
#  MY PORTFOLIO - edit everything on this page right here.
#  Rules: keep the indentation (spaces, not tabs) and the "- " in lists.
#  Text with a colon ":" inside must be in quotes "like: this".
# =====================================================================
template: portfolio.html
title: Home
hide:
  - navigation
  - toc

# ---------- HERO (top of the page) ----------
name_first: Ajay
name_last: Vishwakarma
tagline: "Lead Data Engineer | AWS · Databricks · Snowflake"
# Words that type themselves one after another under the name
typing_roles:
  - Lead Data Engineer
  - Cloud Data Platform Builder
  - Pharma & Life Sciences Data Specialist
intro: >-
  I design and build data platforms on AWS, Databricks and Snowflake, taking
  pipelines from requirements to production for pharma, healthcare and
  automotive clients.
location: Leverkusen, Germany

# PHOTO: upload your picture into docs/assets/ and put its file name here,
# e.g. assets/profile.jpg  (a square photo looks best)
photo: assets/profile.jpg

# Green badge next to the photo. Set show to false to hide it.
availability:
  show: true
  text: Open to opportunities

# Grey row of technologies under the hero (leave empty [] to hide it)
tech_strip: [Python, SQL, PySpark, Databricks, Snowflake, dbt, AWS, Airflow, Terraform]

# ---------- LINKS (leave a value empty "" to hide that button) ----------
links:
  linkedin: https://www.linkedin.com/in/ajay-vishwakarma0512/
  github: https://github.com/AVISHW27
  medium: https://medium.com/@ajay.v0512
  email: ""            # e.g. ajay@example.com -> shows an email button
  cv: ""               # e.g. assets/Ajay_Vishwakarma_CV.pdf -> shows a Download CV button

# ---------- ABOUT ----------
about: >-
  Over 11 years I have moved from ETL support to leading data platform delivery.
  At TCS I worked on Bayer's clinical trial (CTMS) data warehouse as ETL lead and
  primary client contact for GxP-validated releases. At Accenture I build cloud
  pipelines, lakehouses and CI/CD for data teams. I care about pipelines that are
  tested, documented and easy to operate.

stats:
  - number: 11
    suffix: "+"
    label: Years in data engineering
  - number: 4
    suffix: ""
    label: "Industries: pharma, healthcare, automotive, retail"
  - number: 3
    suffix: ""
    label: "Platforms: AWS, Databricks, Snowflake"
  - number: 2
    suffix: ""
    label: Certifications

# ---------- SKILLS ----------
skills:
  - group: Languages
    items: [Python, SQL, PySpark, PL/SQL]
  - group: Platforms & Cloud
    items: [AWS S3, Glue, Athena, Lambda, Redshift, Databricks, Unity Catalog, Snowflake]
  - group: Data Tooling
    items: [dbt, Airflow, Talend, Oracle, PostgreSQL, Streamlit]
  - group: DevOps & IaC
    items: [GitHub Actions, CodePipeline, CodeBuild, Docker, ECS Fargate, Terraform, AWS CDK]
  - group: Domain
    items: [Clinical trials (CTMS), GxP validation, Data governance]

# ---------- EXPERIENCE (newest first; copy one "- role:" block to add a job) ----------
experience:
  - role: Lead Data Engineer
    company: Accenture GmbH, Germany
    period: Jan 2023 – Present
    summary: Data platform delivery for pharma, healthcare and automotive clients.
    points:
      - Built AWS data pipelines with S3, Glue, Athena, Lambda and Redshift for a pharma R&D client, and supported the CTMS to Veeva Vault migration.
      - Built a Databricks on AWS pipeline for a US healthcare client with PySpark, Unity Catalog and Asset Bundles deployed through GitHub Actions.
      - Designed a CI/CD pipeline from scratch for Python data jobs (CodePipeline, CodeBuild, ECR, ECS Fargate, Redshift) with Secrets Manager and SNS alerts.
      - Traced lineage across dbt models on Snowflake, wrote source-to-target mappings and built a Snowflake + dbt proof of concept.
    tags: [AWS, Databricks, Snowflake, dbt, CI/CD]

  - role: IT Analyst (Data & ETL Lead)
    company: Tata Consultancy Services
    period: Feb 2015 – Jan 2023
    summary: Clinical trial (CTMS) data warehouse and GxP projects for Bayer R&D.
    points:
      - Led ETL development on the CTMS data warehouse with Talend, Oracle and PostgreSQL, plus Python, Airflow and Lambda jobs.
      - Modernised legacy integrations with real-time REST APIs and exposed intranet data securely through the Akana API gateway.
      - Primary client contact for requirements, cost estimation, work distribution and GxP documentation (URS, IQ, test cases).
      - Started as ETL Support Engineer for a US retail and pharmacy chain.
    tags: [Talend, Oracle, REST APIs, Airflow, GxP]
    award: TCS Contextual Master award (Life Sciences unit) for the CTMS legacy modernisation

# ---------- PROJECTS (copy one "- title:" block to add a project) ----------
# icon: any name from https://squidfunk.github.io/mkdocs-material/reference/icons-emojis/
#       written like material/snowflake or fontawesome/brands/aws
# type: personal or professional
projects:
  - title: End-to-end ELT on Snowflake with dbt
    type: personal
    icon: material/snowflake
    description: Flat files from AWS S3 loaded into Snowflake and modeled with dbt Core into bronze, silver and gold layers, with incremental models, macros, snapshots and tests.
    tags: [Snowflake, dbt Core, AWS S3]
    link: https://github.com/AVISHW27/Snowflake_DBT_AWS

  - title: dbt on Databricks with Dev/Prod deployment
    type: personal
    icon: material/source-branch
    description: A dbt project on Databricks with separate Dev and Prod environments and a deployment setup for promoting changes between them.
    tags: [dbt, Databricks, Deployment]
    link: https://github.com/AVISHW27/DBT-project-with-deployment-Dev-Prod

  - title: Data Engineering Concepts (this site)
    type: personal
    icon: material/book-open-page-variant
    description: Interview answers and notes built with MkDocs Material, deployed to GitHub Pages on every push through GitHub Actions.
    tags: [MkDocs, GitHub Actions, GitHub Pages]
    link: https://github.com/AVISHW27/Portfolio

  - title: CTMS legacy modernisation
    type: professional
    icon: material/hospital-building
    description: Replaced legacy clinical-trial integrations with real-time REST APIs and exposed intranet data securely through an API gateway. Recognised with a TCS award.
    tags: [REST APIs, Akana, GxP]
    link: ""

  - title: CI/CD for containerised data jobs
    type: professional
    icon: material/pipe
    description: For an automotive client, git push triggers a Docker build; the image goes to ECR and runs on ECS Fargate to load Redshift, with alerts on failure.
    tags: [CodePipeline, Docker, ECS Fargate]
    link: ""

  - title: Lakehouse on Databricks (AWS)
    type: professional
    icon: material/layers-triple
    description: PySpark pipeline on public CMS drug spending data for a US healthcare client, governed with Unity Catalog and deployed with Databricks Asset Bundles.
    tags: [PySpark, Unity Catalog, Asset Bundles]
    link: ""

# ---------- NOTES (cards linking to the knowledge base; one per menu topic) ----------
notes:
  - title: SQL
    link: sql/
    icon: material/database-search
    description: "Querying, analytics SQL and performance."
  - title: Python
    link: python/
    icon: material/language-python
    description: "Python details that matter in data pipelines."
  - title: Spark & PySpark
    link: pyspark/
    icon: simple/apachespark
    description: "Spark internals, performance tuning and streaming."
  - title: Databricks
    link: databricks/
    icon: simple/databricks
    description: "Lakehouse, Delta Lake, CDC, governance and deployment."
  - title: Data Modeling
    link: data-modeling/
    icon: material/sitemap
    description: "Facts, dimensions, SCD and schema design."
  - title: dbt
    link: dbt/
    icon: material/hammer-wrench
    description: "SQL models, tests, seeds and secrets."
  - title: Airflow
    link: airflow/
    icon: simple/apacheairflow
    description: "Orchestration: DAGs, executors, scenarios and platform design."
  - title: Cloud & Warehouses
    link: cloud/
    icon: material/cloud-outline
    description: "AWS lakehouse, Snowflake and platform choices."
  - title: System Design
    link: system-design/
    icon: material/vector-polyline
    description: "Scenario questions, architecture and trade-offs."
  - title: Core Concepts
    link: fundamentals/
    icon: material/lightbulb-on-outline
    description: "The big picture: pipelines, CDC, quality and revision."

# ---------- CERTIFICATIONS & EDUCATION ----------
certifications:
  - name: HashiCorp Certified Terraform Associate
    icon: simple/terraform
    status: Certified
  - name: AWS Certified Cloud Practitioner
    icon: fontawesome/brands/aws
    status: Certified
  - name: Databricks Certified Data Engineer Associate
    icon: simple/databricks
    status: In progress

education:
  - degree: MCA
    detail: Master of Computer Applications
  - degree: BCA
    detail: Bachelor of Computer Applications

languages: [English (professional), Hindi, German (A2)]
---
