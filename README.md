The average person in work in the OECD put in about 1,740 hours in 2025, down 15% from 2,030 in 1970: about seven 40-hour weeks a year fewer. This dataset has average annual hours actually worked per worker for 45 countries, from 1950 for the United States, France and Sweden.

## What stands out

- **Hours have fallen almost everywhere.** All 19 countries with figures for both 1970 and 2025 work fewer hours now. Germany is down 32% (1,960 to 1,330), Japan 29% (2,240 to 1,600), France 25% (1,990 to 1,500). The United States fell only 8%, from 1,950 to 1,800.
- **Korea is catching up fast.** Its figures start in 2008 at 2,230 hours and were 1,830 in 2025, a fall of 18%.
- **Covid cut hours and they have not come all the way back.** The OECD average dropped from 1,770 in 2019 to 1,690 in 2020, and was 1,740 in 2025.
- **A four-day week is 1,664 hours** (32 hours for 52 weeks). In 2025, 21 of the 38 OECD members already average fewer than that per worker, among them Germany, France, the Netherlands, the United Kingdom and Japan. This is an average over everyone in work, part-timers included, so it does not mean those workers are on a four-day week; it shows how far the average has already fallen.
- **Levels still differ widely,** but OECD warns against ranking them (see Caveats). Colombia, Mexico and Costa Rica are above 2,100 hours; Germany, Denmark and Norway are below 1,400.

## Data

OECD's "Average annual hours actually worked per worker": total hours worked over the year divided by the average number of people in employment, part-time workers included.

- `data/hours-worked.csv`: one row per country and year, 1950 to 2025 (2,064 rows, 45 countries). Columns: `country_code`, `country`, `oecd_member`, `year`, `hours_per_worker` (employees and the self-employed together) and `hours_per_employee` (employees only). Values are OECD's, unchanged. Either hours column is blank where OECD has no figure.
- `data/oecd-average.csv`: OECD's own average for all members, 1970 to 2025 (56 rows), with the same two hours columns.
- `data/latest.csv`: each country's latest year with a figure, highest hours first (45 rows): 2025 for 41 countries, 2024 for Colombia and Peru, 2021 for Türkiye and 2020 for Russia.

The 38 OECD members are all included. OECD also covers Bulgaria, Croatia, Cyprus, Malta, Peru, Romania and Russia (`oecd_member` is false for these). The series start in 1950 for the United States, France and Sweden, 1960 for Finland, 1961 for Canada, 1970 for many other members, and in the 1990s for most of the rest; Korea starts in 2008 and Peru in 2004.

Selected values (`hours_per_worker`):

| Country | 1970 | 1990 | 2019 | 2025 |
|---|---:|---:|---:|---:|
| Germany | 1,960 | 1,573 | 1,372 | 1,332 |
| France | 1,993 | 1,645 | 1,504 | 1,498 |
| Japan | 2,243 | 2,031 | 1,644 | 1,598 |
| United Kingdom | 1,775 | 1,617 | 1,537 | 1,533 |
| United States | 1,949 | 1,878 | 1,823 | 1,800 |
| OECD average | 2,031 | 1,872 | 1,766 | 1,736 |

## Caveats

- **Compare trends, not levels.** OECD's metadata says: "The data are intended for comparisons of trends over time; they are unsuitable for comparisons of the level of average annual hours of work for a given year, because of differences in their sources." Countries measure hours with different surveys and definitions, so the gap between two countries in one year can partly be method.
- **Average over everyone in work.** The figure counts part-time workers, so a country with many part-timers (the Netherlands) has low average hours even if full-time workers put in a long week. It is also the average over a year, holidays and sick leave included: 1,664 hours is not the same as a 32-hour working week.
- **Actual hours, not contract hours.** The series is hours actually worked, which fall in recessions and in Covid years (2020).
- **Latest years differ.** `latest.csv` mixes 2020 to 2025. The newest year is the most likely to be revised. Colombia 2025 has no value in OECD's data, so its latest is 2024.
- **Sources change over time.** OECD's notes say it provides historical data for members over as long a period as possible, often from before they joined, and the underlying surveys changed. Breaks are not flagged in the data. OECD's labour force notes say data for unified Germany are available from 1991; OECD does not say whether Germany's earlier hours cover West Germany only, and the series shows no jump at 1991.
- **The OECD average** is OECD's own aggregate, not a simple mean of the country rows. Its 2025 values carry more decimals than the country rows because OECD publishes them that way.
- **OECD's own flag.** OECD marks the dataflow as non-production in its structure file. Every observation has status "normal value".
- **Employees only starts later.** `hours_per_employee` is missing for Peru and for some countries' early years.

## Source and licence

Source: OECD, Average annual hours actually worked per worker (dataflow `OECD.ELS.SAE:DSD_HW@DF_AVG_ANN_HRS_WKD`, version 1.0), retrieved on 2026-12-05 from the OECD Data Explorer API (`https://sdmx.oecd.org/public/rest/`). OECD's detailed notes and sources are in [LFS notes and sources](https://www.oecd.org/content/dam/oecd/en/data/datasets/employability-data/LFSNOTES_SOURCES.pdf). The fetch follows the pattern of [oecd-average-wages](https://github.com/datasets/oecd-average-wages). See `archive/PROVENANCE.md`.

Please cite: OECD (2026), Average annual hours actually worked per worker, https://sdmx.oecd.org/public/rest/data/OECD.ELS.SAE,DSD_HW@DF_AVG_ANN_HRS_WKD/all (accessed on 5 December 2026). This is DataHub's tidy extract; it is not an official OECD product.

Licence: OECD [Terms & Conditions](https://www.oecd.org/en/about/terms-conditions.html), section 3 (Data), archived in `archive/oecd-terms-and-conditions.txt` from the Internet Archive's snapshot of 3 December 2026 (oecd.org refuses scripted requests). It says: "Except where additional restrictions apply as stated above, you can extract from, download, copy, adapt, print, distribute, share and embed Data for any purpose, even for commercial use. You must give appropriate credit to the OECD by using the citation associated with the relevant Data, or, if no specific citation is available, you must cite the source information using the following format: OECD (year), (dataset name),(data source) DOI or URL (accessed on (date)). When sharing or licensing work created using the Data, you agree to include the same acknowledgment requirement in any sub-licenses that you grant, along with the requirement that any further sub-licensees do the same." The OECD does not label this dataflow CC BY 4.0, so it is not offered here under that licence: reuse needs the credit above, passed on to anyone you share it with. The section also says some data may be subject to third-party restrictions; the dataflow's metadata names none.

## Upkeep

UPKEEP_PLACEHOLDER
