---
tags: [Databricks, Security, Governance]
---

# PII and data security

<span class="badge hard">Hard</span>

## How do you handle PII (email, phone, address) in a pipeline?

!!! success "Short answer"
    PII = any data that can identify a person. Protect it in layers: **find and tag** it, **don't carry** what you don't need, **protect** it (mask, hash, tokenize, encrypt), **control** who sees it, and **audit** access.

| Method | What it means | Example |
|---|---|---|
| Classify / tag | Mark PII columns | `email` tagged `pii = email` |
| Minimize | Carry only needed columns | Gold has no phone column |
| Masking | Most users see a hidden version | `a****@gmail.com` |
| Hashing | One-way fingerprint, still joinable | `email → 9f86d08...` |
| Tokenization | Random token, real value in a vault | `9876543210 → TKN_000123` |
| Encryption | Scrambled with a key | `aes_encrypt(phone, key)` |
| Access control | Only the right groups read raw values | GRANT, column masks, row filters |
| Audit | Log who read PII | `system.access.audit` |

```mermaid
flowchart LR
    B["Bronze<br/>raw PII, very few people,<br/>encrypt sensitive columns"] --> S["Silver<br/>only needed PII,<br/>hashed / tokenized / masked"] --> G["Gold<br/>usually no raw PII,<br/>aggregates or hashed keys"]
```

Data that isn't there can't leak: if no report needs `phone`, don't carry it into silver and gold.

## A Unity Catalog tag doesn't hide anything. Why use it?

A tag is a label (`pii = email`). Its value: security, search and audit can be **driven by the label** instead of by hand per table.

```sql
ALTER TABLE silver.customers ALTER COLUMN email SET TAGS ('pii' = 'email');

-- Find every PII column in the company
SELECT catalog_name, schema_name, table_name, column_name, tag_value
FROM system.information_schema.column_tags WHERE tag_name = 'pii';
```

- **ABAC policies:** one rule like "mask every column tagged `pii = email` except for `pii_readers`" protects new tables automatically.
- **GDPR / DPDP requests:** find where a customer's PII lives in one query.
- **Audit:** show auditors where PII is and who can access it.

!!! tip
    Tag = the label, policy = the lock. The label tells the lock where to go.

## How do you mask PII in Databricks?

Masking is applied **at read time** based on who asks; the stored data doesn't change.

```sql
CREATE FUNCTION security.mask_email(email STRING) RETURNS STRING
RETURN CASE WHEN is_account_group_member('pii_readers') THEN email
            ELSE concat(left(email, 1), '****@', split(email, '@')[1]) END;

ALTER TABLE silver.customers ALTER COLUMN email SET MASK security.mask_email;
```

Same query, different users: support (in `pii_readers`) sees `aarav.s@gmail.com`, an analyst sees `a****@gmail.com`.

Other ways: a **dynamic view** with the same `CASE` (older), **static masking** into a dev/test copy, or an **ABAC policy** on a tag.

## Hashing can't be reversed. Why not just write "XXXX"?

A fixed string makes every value the same, so the column is useless. A hash is **deterministic**: same input → same output. You can still join, count distinct customers, find duplicate accounts and look one customer up, without seeing the email.

```sql
SELECT id, sha2(concat(email, secret('pii_scope', 'email_salt')), 256) AS email_hash
FROM bronze.customers;
```

**Why the salt?** Without it, anyone can hash all 10-digit phone numbers and match them (brute force / rainbow table). Keep the salt secret in Databricks Secrets and use the same salt everywhere, or joins break.

## What is tokenization, and does it work on 10 million rows?

Tokenization replaces the value with a **random token** and keeps the mapping in a restricted **vault table**. Unlike hashing it can be reversed, but only with vault access. 10M rows is normal: it is done in bulk with Spark, not row by row.

```sql
-- 1 + 2: add new values to the vault
MERGE INTO security.phone_vault v
USING (SELECT DISTINCT phone FROM bronze.customers) s
ON v.real_phone = s.phone
WHEN NOT MATCHED THEN INSERT (token, real_phone, created_at) VALUES (uuid(), s.phone, current_date());

-- 3: replace phone with its token
SELECT c.id, c.name, v.token AS phone_token
FROM bronze.customers c JOIN security.phone_vault v ON c.phone = v.real_phone;
```

| | Hashing | Tokenization |
|---|---|---|
| Reversible? | No | Yes, through the vault |
| Extra table? | No | Yes |
| Use when | You never need the real value | You sometimes need it (SMS, support call) |

## Where does encryption happen in the medallion layers?

- **At rest:** automatic. S3 / ADLS encrypt all files; you can use your own key (customer-managed key).
- **Column-level:** you add it. Encrypt sensitive columns **early (bronze)** and decrypt **only at read time** for allowed users, never into a stored gold table.

```sql
CREATE OR REPLACE TABLE bronze.customers_secure AS
SELECT id, name, base64(aes_encrypt(phone, secret('pii_scope', 'aes_key'))) AS phone_enc
FROM landing_customers;

CREATE VIEW silver.customers_v AS
SELECT id, name,
  CASE WHEN is_account_group_member('pii_readers')
       THEN cast(aes_decrypt(unbase64(phone_enc), secret('pii_scope', 'aes_key')) AS STRING)
       ELSE '******' END AS phone
FROM bronze.customers_secure;
```

Keys live in Databricks Secrets (or Key Vault / KMS behind a secret scope), never in a notebook. Encrypted values can't be joined, so keep a salted hash column for joins.

## How does access control work in Databricks?

Unity Catalog. Give permissions to **groups**, not people, at three levels:

```sql
-- 1. Objects: analysts get gold only
GRANT USE CATALOG ON CATALOG prod TO `analysts`;
GRANT USE SCHEMA  ON SCHEMA prod.gold TO `analysts`;
GRANT SELECT      ON SCHEMA prod.gold TO `analysts`;

-- 2. Columns: column masks (above)

-- 3. Rows: row filters
CREATE FUNCTION security.city_filter(city STRING) RETURNS BOOLEAN
RETURN is_account_group_member('admins')
    OR (is_account_group_member('pune_team') AND city = 'Pune');
ALTER TABLE silver.customers SET ROW FILTER security.city_filter ON (city);
```

Least privilege, groups not users, a small `pii_readers` group, and audit in `system.access.audit`.

??? quote "Interview line"
    "I classify and tag PII in Unity Catalog and only carry the PII columns we really need. Raw PII stays in a restricted bronze layer. In silver and gold I hash or tokenize identifiers and use column masks, so most users see masked values. Access goes to groups with least privilege, regional data gets row filters, and everything is audited."
