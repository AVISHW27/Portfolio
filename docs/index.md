---
# =====================================================================
#  MY PORTFOLIO - the whole website is built from this file.
#  Rules: keep the indentation (spaces, not tabs) and the "- " in lists.
#  Put text in quotes "like: this" when it contains a colon ":".
# =====================================================================
template: portfolio.html
title: Senior Data Engineer
hide:
  - navigation
  - toc

# ---------- HERO (top of the page) ----------
name_first: Ajay
name_last: Vishwakarma
tagline: "Senior Data Engineer | CTMS | AWS · Azure · Databricks · Spark"
# Words that type themselves one after another under the name
typing_roles:
  - Senior Data Engineer
  - Cloud Data Platform Builder
  - Life Sciences & CTMS Data Specialist
intro: >-
  I design, build and run cloud data platforms on AWS, Azure, Databricks and
  Snowflake, turning raw data into trusted data products for life sciences,
  healthcare, automotive and retail teams.
location: Leverkusen, Germany

# PHOTO: upload a picture into docs/assets/ and put its file name here
photo: assets/profile.jpg

# Badge next to the photo. Set show to false to hide it.
availability:
  show: true
  text: Open to opportunities

# Grey row of technologies under the hero (leave empty [] to hide it)
tech_strip: [Python, SQL, PySpark, Databricks, AWS, Azure, Snowflake, dbt, Airflow, Terraform]

# ---------- LINKS (leave a value empty "" to hide that button) ----------
links:
  linkedin: https://www.linkedin.com/in/ajay-vishwakarma0512/
  github: https://github.com/AVISHW27
  medium: https://medium.com/@ajay.v0512
  email: ""            # e.g. you@example.com -> shows an email button
  cv: ""               # e.g. assets/Ajay_Vishwakarma_CV.pdf -> shows a Download CV button

# ---------- ABOUT ----------
about: >-
  For more than 11 years I have worked across the whole data journey, from keeping
  mission-critical ETL running for a US pharmacy chain to leading cloud data platform
  delivery at Accenture. Much of my career is in life sciences: five years on
  Bayer R&D's clinical trial (CTMS) data warehouse in a GxP-validated environment,
  as ETL developer, ETL lead and primary client contact. Today I build pipelines,
  lakehouses, CI/CD and governance on AWS, Azure and Databricks. I care about data
  that is tested, documented, secure and easy to operate.

stats:
  - number: 11
    suffix: "+"
    label: Years in data engineering
  - number: 5
    suffix: ""
    label: Years on GxP clinical trial data
  - number: 5
    suffix: ""
    label: "Industries: life sciences, healthcare, automotive, energy, retail"
  - number: 2
    suffix: ""
    label: Awards at TCS

# ---------- SKILLS ----------
skills:
  - group: Languages
    items: [Python, SQL, PySpark, PL/SQL, Bash]
  - group: Cloud & Platforms
    items: [AWS S3, Glue, Athena, Lambda, Redshift, Azure Data Factory, Azure Databricks, Blob Storage, Databricks, Unity Catalog, Delta Lake, Snowflake]
  - group: Orchestration & ETL
    items: [Airflow, dbt, Dagster, Talend (ESB, TAC), Ab Initio, Streamlit]
  - group: Databases
    items: [Oracle 11g/12c/19c, PostgreSQL, SQL Server, MongoDB, Redshift]
  - group: DevOps & IaC
    items: [GitHub Actions, Azure DevOps, CodePipeline, CodeBuild, Docker, ECS Fargate, Kubernetes, Terraform, AWS CDK]
  - group: Domain & Practices
    items: [Clinical trials (CTMS), GxP validation, Data governance, DataOps, Agile / Scrum]

# ---------- EXPERIENCE ----------
# Newest company first. Each company has one or more roles (location per role is optional).
# To add a job: copy one "- company:" block and paste it at the top.
# "projects" inside a role is optional (client engagements, big deliveries).
experience:
  - company: Accenture GmbH
    location: Düsseldorf, Germany
    period: Jan 2023 – Present
    roles:
      - title: Lead Data Engineer
        period: Jan 2023 – Present
        location: Düsseldorf, Germany
        summary: Cloud data platforms and DataOps for life sciences, healthcare, automotive and energy clients.
        points:
          - Design, build and run production data pipelines and source integrations on AWS and Azure (Data Factory, Databricks, Blob Storage) with Python and PySpark, for batch and streaming.
          - Build reusable pipeline components, CI/CD templates and automation so teams develop, test and deploy data products the same way (DataOps).
          - Automate CI/CD, testing and infrastructure with GitHub Actions, Azure DevOps, Terraform and Docker for faster and more reliable releases.
          - Set up governance foundations with Unity Catalog and Delta Lake, covering metadata, lineage and role-based access.
          - Build analytical models, semantic layers and internal tools, including a Streamlit app, that give business teams secure self-service access to data.
          - Migrated a legacy data warehouse to Snowflake and built a Snowflake + dbt proof of concept.
        projects:
          - name: Pharma R&D
            detail: AWS data pipelines on S3, Glue, Athena, Lambda and Redshift, data governance, and support for the CTMS to Veeva Vault migration.
            tags: [AWS Glue, Athena, Redshift, Lambda]
          - name: US healthcare
            detail: Lakehouse on Databricks (AWS) for CMS drug spending data, with PySpark and Unity Catalog, deployed with Asset Bundles and GitHub Actions.
            tags: [Databricks, PySpark, Unity Catalog]
          - name: Automotive
            detail: Main engineer on a CI/CD pipeline built from scratch for containerised Python data jobs, from git push through CodeBuild and ECR to ECS Fargate loading Redshift, with SNS alerts.
            tags: [CodePipeline, Docker, ECS Fargate]
          - name: Energy
            detail: Traced lineage across existing dbt models on Snowflake and wrote source-to-target mapping documents.
            tags: [Snowflake, dbt]
        tags: [AWS, Azure, Databricks, Snowflake, Terraform, CI/CD]

  - company: Tata Consultancy Services
    location: Noida, India · Leverkusen, Germany
    period: Feb 2015 – Oct 2022 · 7 yrs 9 mos
    roles:
      - title: IT Analyst · Data & ETL Lead
        period: Oct 2020 – Oct 2022
        location: Leverkusen, Germany
        summary: Clinical Trial Management System (CTMS) data warehouse for Bayer R&D, in a GxP-governed environment.
        points:
          - Managed and optimised the end-to-end CTMS data warehouse with Talend, Oracle and PostgreSQL, plus Python, Airflow and Lambda jobs.
          - Modernised legacy integrations with real-time inbound and outbound REST APIs and exposed intranet data securely through the Akana API gateway.
          - Primary client contact for requirements, cost estimation and work distribution, and owner of GxP documentation (URS, IQ, test cases).
          - Built a CTMS data pipeline in dbt with data tests.
        award: TCS Contextual Master award (Life Sciences unit) for the CTMS legacy modernisation
        tags: [Talend, Oracle, REST APIs, Airflow, dbt, GxP]

      - title: IT Analyst · ETL Developer (Life Sciences)
        period: Oct 2017 – Sep 2020
        location: Noida, India
        summary: ETL and integration for a German multinational pharmaceutical and life sciences company.
        points:
          - Built Talend (v6.4 and 7.2) ETL for data migration and integration from Oracle, flat files, XML/CSV files and REST APIs.
          - Implemented REST APIs with Talend ESB and the Akana gateway; scheduled jobs and routes in Talend Administration Center.
          - Wrote stored procedures, functions, views, triggers and complex SQL in Oracle PL/SQL and SQL Server.
          - Created reusable joblets, took part in the Talend upgrade from 6.4 to 7.2 and the move from on-premises to cloud, and trained team members.
          - Worked to GxP standards (change requests, URS, IQ, system test cases) in Agile and Waterfall teams with Jira and Confluence.
        tags: [Talend ESB, Oracle PL/SQL, SQL Server, MongoDB, GxP]

      - title: Assistant Software Engineer · ETL Support
        period: Feb 2015 – Sep 2017
        location: Noida, India
        summary: Retail, for the second-largest pharmacy chain in the United States.
        points:
          - Maintained, monitored and enhanced mission-critical Ab Initio ETL jobs on high-volume transactional data.
          - Supported and tested mission-critical IVR (interactive voice response) applications end to end.
          - Automated batch runs and maintenance with Bash scripts and crontab; versioned code in SVN.
          - Handled change requests and incidents in BMC Remedy and designed test cases with client approval.
          - Recognised by the client for high-quality ETL deliveries.
        tags: [Ab Initio, Bash, Crontab, BMC Remedy]

# ---------- PROJECTS (copy one "- title:" block to add a project) ----------
# icon: any name from https://squidfunk.github.io/mkdocs-material/reference/icons-emojis/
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

  - title: CTMS legacy modernisation
    type: professional
    icon: material/hospital-building
    description: Replaced legacy clinical-trial integrations with real-time REST APIs and exposed intranet data securely through an API gateway. Recognised with the TCS Contextual Master award.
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

  - title: Talend upgrade and cloud move
    type: professional
    icon: simple/talend
    description: Part of the team that upgraded Talend from 6.4 to 7.2 and moved it from on-premises to the cloud for a pharma client, with reusable joblets and team training.
    tags: [Talend, Migration, GxP]
    link: ""

# ---------- WRITING (Medium) ----------
writing:
  title: I write about data engineering on Medium
  text: >-
    Practical articles on the things I use every day, written in plain words with
    examples and diagrams.
  topics: [SQL, Python, PySpark, Databricks, dbt, Airflow, Data Modeling, System Design]
  link: https://medium.com/@ajay.v0512

# ---------- CERTIFICATIONS ----------
# issuer and date are optional. status "In progress" shows an amber badge,
# "Certified" a green one, anything else a grey one
certifications:
  - name: HashiCorp Certified Terraform Associate
    issuer: HashiCorp
    icon: simple/terraform
    status: Certified
  - name: AWS Certified Cloud Practitioner
    issuer: Amazon Web Services
    date: Apr 2023
    icon: fontawesome/brands/aws
    status: Certified
  - name: Databricks Certified Data Engineer Associate
    issuer: Databricks
    icon: simple/databricks
    status: In progress
  - name: Dagster & dbt
    issuer: Dagster Labs
    date: Sep 2026
    icon: material/graph-outline
    status: Completed
  - name: dbt Fundamentals
    issuer: dbt Labs
    date: Jan 2023
    icon: material/hammer-wrench
    status: Completed
  - name: Databricks Lakehouse Fundamentals
    issuer: Databricks Academy
    date: Sep 2023
    icon: simple/databricks
    status: Completed
  - name: SQL (Advanced) Certificate
    icon: material/database
    status: Completed
  - name: "Oracle Database 12c: Basic SQL"
    icon: material/database-outline
    status: Completed
  - name: "100 Days of Code: The Complete Python Pro Bootcamp"
    icon: fontawesome/brands/python
    status: Completed
  - name: Bash Shell Scripting
    icon: material/bash
    status: Completed
  - name: Kubernetes Foundation Training
    icon: simple/kubernetes
    status: Completed

# ---------- AWARDS ----------
awards:
  - name: Contextual Master Award
    detail: TCS, Life Sciences unit, for the CTMS legacy modernisation
  - name: Fresco Play Miles Award
    detail: Tata Consultancy Services

# ---------- EDUCATION & LANGUAGES ----------
education:
  - degree: MCA
    detail: Master of Computer Applications, Shanmugha Arts, Science, Technology and Research Academy
  - degree: BCA
    detail: Bachelor of Computer Applications, Dr. Virendra Swarup Institute of Computer Studies, Kanpur

languages: [Hindi (native), English (professional), German (A2)]
---
