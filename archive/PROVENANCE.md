# Provenance

Retrieved 2026-12-05 by `scripts/fetch.mjs` from the OECD Data Explorer SDMX API (https://sdmx.oecd.org/public/rest/). No key is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details. The producer is the OECD itself (Employment, Labour and Social Affairs: Labour statistics); no republisher is used. The fetch pattern is that of https://github.com/datasets/oecd-average-wages (`scripts/fetch.mjs`).

## What was fetched

| File | What | Query |
|---|---|---|
| `avg-ann-hrs-wkd.csv` | `OECD.ELS.SAE:DSD_HW@DF_AVG_ANN_HRS_WKD` v1.0, "Average annual hours actually worked per worker", SDMX-CSV with labels | `/data/OECD.ELS.SAE,DSD_HW@DF_AVG_ANN_HRS_WKD/all?format=csvfilewithlabels` (the whole dataflow). 3,835 observations |
| `avg-ann-hrs-wkd-structure.xml` | the same dataflow, structure with codelists (`references=all`) | |
| `lfs-notes-sources.pdf` | OECD, "Detailed notes and sources" (labour force survey notes), 55 pages, linked from the dataflow description | https://www.oecd.org/content/dam/oecd/en/data/datasets/employability-data/LFSNOTES_SOURCES.pdf |
| `oecd-terms-and-conditions.txt` | OECD Terms & Conditions page text | https://www.oecd.org/en/about/terms-conditions.html, read from the Internet Archive snapshot of 2026-12-03 21:18:59 UTC, because oecd.org answers scripted requests with HTTP 403 (Cloudflare). Navigation removed. Same file as archived for plastic-waste-by-country. |

`sources.json` records each URL, size, sha256 and retrieval date for the fetched files. OECD may return HTTP 429 or 500 to bursts of requests; the fetch waits and retries.

Dimensions in the data: every observation has measure `HW` (hours worked), unit `H_Y_PS` (hours per year per person), employment status `EMP`, work period `A` (annual), hours type `ACTUAL`, aggregation `MEAN`, job coverage `_T` (total) and observation status `A` (normal value). The series differ by `REF_AREA` (45 countries plus the `OECD` aggregate) and `WORKER_STATUS` (`_T` total employment; `ICSE93_1` employees). One observation, Colombia 2025 (total employment), has no value and is skipped.

OECD's dataflow description (from the structure file): "The concept used is the total number of hours worked over the year divided by the average number of people in employment. The data are intended for comparisons of trends over time; they are unsuitable for comparisons of the level of average annual hours of work for a given year, because of differences in their sources. Part-time workers are covered as well as full-time workers."

## What the build does

`scripts/build.mjs` reads the code columns by name and pivots the two worker statuses into columns `hours_per_worker` (`_T`) and `hours_per_employee` (`ICSE93_1`), one row per country and year, copying values unchanged. It moves the `OECD` aggregate to `data/oecd-average.csv`, adds `oecd_member` (hand list of the 38 members; seven non-member countries listed by hand), and writes `data/latest.csv` (each country's latest year with a total-employment figure). It stops if any dimension takes an unexpected value, a key is duplicated, a value is not between 0 and 4,000, an unknown country appears, a member is missing, or more than three values are blank.

## Terms

OECD Terms & Conditions, section 3 "Data": quoted in full in the README. It permits use for any purpose, including commercial, with credit to the OECD, passed on to sub-licensees. It is not CC BY 4.0, so the package licence is the OECD terms, named as such. The dataflow's metadata contains no third-party restriction. The archived page was checked for embedded keys or tokens: it is plain text, nothing to redact.

## Upkeep test

On 2026-12-05 the fetch (`node scripts/fetch.mjs`, five attempts over about two and a half minutes) was run on a GitHub Actions runner (workflow run https://github.com/datasets/hours-worked-by-country/actions/runs/47521327684): OECD answered HTTP 500 every time, while the same request returned 200 from a normal network minutes before and after. The dataset is therefore frozen (no refresh workflow); the same happened to tax-revenue-by-country.
