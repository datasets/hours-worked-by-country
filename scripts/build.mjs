// Build data/*.csv from archive/avg-ann-hrs-wkd.csv (OECD SDMX-CSV with labels).
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
// Source: OECD.ELS.SAE:DSD_HW@DF_AVG_ANN_HRS_WKD, "Average annual hours actually worked per worker".
// One row per country and year. Two measures, values copied unchanged from OECD (hours per year):
//   hours_per_worker    WORKER_STATUS=_T        total employment (employees and the self-employed)
//   hours_per_employee  WORKER_STATUS=ICSE93_1  employees only
// The OECD aggregate (REF_AREA=OECD) goes to its own file so every row of hours-worked.csv is a country.
// The build stops if the structure changes, a key is duplicated, a value is not positive, an unexpected
// country appears, or the OECD member list is not the 38 current members.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const fail = (msg) => { console.error(`build: ${msg}`); process.exit(1); };

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const [header, ...body] = parseCSV(readFileSync(join(ROOT, "archive", "avg-ann-hrs-wkd.csv"), "utf8"));
const col = (name) => { const i = header.indexOf(name); if (i < 0) fail(`missing column ${name}`); return i; };
const C = Object.fromEntries(["STRUCTURE_ID", "REF_AREA", "MEASURE", "UNIT_MEASURE", "SEX", "AGE", "LABOUR_FORCE_STATUS", "WORK_PERIOD", "HOURS_TYPE", "WORKER_STATUS", "WORK_TIME_ARNGMNT", "AGGREGATION_OPERATION", "HOUR_BANDS", "JOB_COVERAGE", "TIME_PERIOD", "OBS_VALUE", "OBS_STATUS"].map((n) => [n, col(n)]));
if (header[C.REF_AREA + 1] !== "Reference area") fail("unexpected label column for REF_AREA");

const expect = { STRUCTURE_ID: "OECD.ELS.SAE:DSD_HW@DF_AVG_ANN_HRS_WKD(1.0)", MEASURE: "HW", UNIT_MEASURE: "H_Y_PS", SEX: "_Z", AGE: "_Z", LABOUR_FORCE_STATUS: "EMP", WORK_PERIOD: "A", HOURS_TYPE: "ACTUAL", WORK_TIME_ARNGMNT: "_Z", AGGREGATION_OPERATION: "MEAN", HOUR_BANDS: "_Z", JOB_COVERAGE: "_T", OBS_STATUS: "A" };
const STATUS = { _T: "hours_per_worker", ICSE93_1: "hours_per_employee" };
const MEMBERS = new Set("AUS AUT BEL CAN CHE CHL COL CRI CZE DEU DNK ESP EST FIN FRA GBR GRC HUN IRL ISL ISR ITA JPN KOR LTU LUX LVA MEX NLD NOR NZL POL PRT SVK SVN SWE TUR USA".split(" "));
const NON_MEMBERS = new Set("BGR CYP HRV MLT PER ROU RUS".split(" "));

const names = new Map(), cells = new Map();
let blank = 0;
for (const r of body) {
  if (r.length < header.length) continue;
  for (const [k, v] of Object.entries(expect)) if (r[C[k]] !== v) fail(`${k}=${r[C[k]]}, expected ${v}`);
  const measure = STATUS[r[C.WORKER_STATUS]] ?? fail(`worker status ${r[C.WORKER_STATUS]}`);
  const area = r[C.REF_AREA], year = r[C.TIME_PERIOD];
  if (!/^[A-Z]{3,4}$/.test(area)) fail(`unexpected area ${area}`);
  if (area !== "OECD" && !MEMBERS.has(area) && !NON_MEMBERS.has(area)) fail(`unexpected country ${area}`);
  if (!/^(19|20)\d\d$/.test(year)) fail(`bad year ${year}`);
  if (r[C.OBS_VALUE] === "") { blank++; continue; } // OECD lists Colombia 2025 with no value
  const value = Number(r[C.OBS_VALUE]);
  if (!(value > 0 && value < 4000)) fail(`implausible value ${area} ${year} ${r[C.OBS_VALUE]}`);
  names.set(area, r[C.REF_AREA + 1]);
  const key = `${area}|${year}`;
  if (!cells.has(key)) cells.set(key, {});
  const cell = cells.get(key);
  if (measure in cell) fail(`duplicate ${measure} ${key}`);
  cell[measure] = r[C.OBS_VALUE];
}
if (blank > 3) fail(`${blank} blank values; expected at most 3`);
for (const m of MEMBERS) if (!names.has(m)) fail(`member ${m} missing`);

const rows = [...cells].map(([key, c]) => { const [area, year] = key.split("|"); return { area, year: +year, ...c }; });
rows.sort((a, b) => (a.area === b.area ? a.year - b.year : (names.get(a.area) > names.get(b.area) ? 1 : -1)));
const q = (s) => (/[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
const out = (name, lines) => writeFileSync(join(ROOT, "data", name), lines.join("\n") + "\n");

const countries = rows.filter((r) => r.area !== "OECD");
out("hours-worked.csv", [
  "country_code,country,oecd_member,year,hours_per_worker,hours_per_employee",
  ...countries.map((r) => [r.area, q(names.get(r.area)), MEMBERS.has(r.area), r.year, r.hours_per_worker ?? "", r.hours_per_employee ?? ""].join(",")),
]);

out("oecd-average.csv", [
  "year,hours_per_worker,hours_per_employee",
  ...rows.filter((r) => r.area === "OECD").map((r) => [r.year, r.hours_per_worker ?? "", r.hours_per_employee ?? ""].join(",")),
]);

// Each country's latest year with a total-employment figure.
const latest = new Map();
for (const r of countries) if (r.hours_per_worker !== undefined) latest.set(r.area, r);
out("latest.csv", [
  "country_code,country,oecd_member,year,hours_per_worker,hours_per_employee",
  ...[...latest.values()].sort((a, b) => b.hours_per_worker - a.hours_per_worker).map((r) => [r.area, q(names.get(r.area)), MEMBERS.has(r.area), r.year, r.hours_per_worker, r.hours_per_employee ?? ""].join(",")),
]);
console.log(`hours-worked.csv ${countries.length} rows, ${names.size - 1} countries; oecd-average.csv ${rows.length - countries.length} rows; latest.csv ${latest.size} rows; ${blank} blank value(s) skipped`);
