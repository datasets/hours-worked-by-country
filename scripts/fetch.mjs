// Download OECD average annual hours actually worked per worker from the OECD Data Explorer SDMX API
// (https://sdmx.oecd.org/public/rest/, no key) into archive/.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// Dataflow OECD.ELS.SAE:DSD_HW@DF_AVG_ANN_HRS_WKD, "Average annual hours actually worked per worker".
// The whole dataflow is small (under 4,000 observations), so all of it is downloaded, as SDMX-CSV with
// codes and labels. Same pattern as https://github.com/datasets/oecd-average-wages (scripts/fetch.mjs).
// Writes archive/avg-ann-hrs-wkd.csv, archive/avg-ann-hrs-wkd-structure.xml and archive/sources.json
// (URL, bytes, sha256, date). Every request carries an identified User-Agent with a project contact;
// no personal details. The fetch fails loudly on any HTTP error or a non-CSV answer.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://sdmx.oecd.org/public/rest";
const AGENCY = "OECD.ELS.SAE";
const FLOW = "DSD_HW@DF_AVG_ANN_HRS_WKD";

const sha = (b) => createHash("sha256").update(b).digest("hex");

// curl, not Node's fetch: OECD answers Node's HTTP/1.1 client with HTTP 500 on the larger files and to
// GitHub Actions runners (the same URL returns 200 to curl). It also rate-limits with 429 or 500, so
// space requests 15 s apart and retry with back-off. Pattern: datasets/plastic-waste-by-country.
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, accept) {
  await pause(15000);
  const args = ["-sS", "--fail", "--compressed", "-L", "-A", UA];
  if (accept) args.push("-H", `Accept: ${accept}`);
  for (let attempt = 1; ; attempt++) {
    try {
      return execFileSync("curl", [...args, url], { maxBuffer: 256 * 1024 * 1024 });
    } catch (e) {
      if (attempt >= 8) throw new Error(`${url}: ${String(e.stderr ?? e.message).trim()}`);
      await pause(30000 * attempt);
    }
  }
}

const files = [];
const save = (name, buf, url, extra = {}) => {
  writeFileSync(join(ARCHIVE, name), buf);
  files.push({ name, url, bytes: buf.length, sha256: sha(buf), ...extra });
};

const dataUrl = `${API}/data/${AGENCY},${FLOW}/all?format=csvfilewithlabels`;
const data = await get(dataUrl);
const text = data.toString("utf8");
if (!text.startsWith("STRUCTURE,")) throw new Error(`not SDMX-CSV: ${text.slice(0, 120)}`);
const rows = text.trim().split("\n").length - 1;
save("avg-ann-hrs-wkd.csv", data, dataUrl, { rows });
await new Promise((r) => setTimeout(r, 15000));
const structureUrl = `${API}/dataflow/${AGENCY}/${FLOW}/latest?references=all`;
save("avg-ann-hrs-wkd-structure.xml", await get(structureUrl), structureUrl);
console.log(`${FLOW}: ${rows} observations`);
writeFileSync(
  join(ARCHIVE, "sources.json"),
  JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files }, null, 2) + "\n",
);
