// Checks that the site serves the same registry items as r/ in this repo. Run by .github/workflows/registry-match.yml.
// The repo's items point their registryDependencies to raw.githubusercontent.com; the site's point to the site.
// Everything else must be equal, so installing from the site gives the code you can read here.
// Usage: node .github/scripts/match-site.mjs   (REGISTRY_BASE overrides https://maito.dev)
import { readdirSync, readFileSync } from "node:fs";

const SITE = "https://maito.dev";
const BASE = process.env.REGISTRY_BASE ?? SITE;
const RAW = /^https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/main\/r\//;
const toSite = (item) => item.registryDependencies
  ? { ...item, registryDependencies: item.registryDependencies.map((u) => u.replace(RAW, `${SITE}/r/`)) }
  : item;

const names = readdirSync("r").filter((f) => f.endsWith(".json"));
const missing = [], different = [];
for (let i = 0; i < names.length; i += 16) {
  await Promise.all(names.slice(i, i + 16).map(async (name) => {
    const res = await fetch(`${BASE}/r/${name}`);
    if (res.status === 404) return missing.push(name);
    if (!res.ok) throw new Error(`${BASE}/r/${name}: HTTP ${res.status}`);
    const here = JSON.stringify(toSite(JSON.parse(readFileSync(`r/${name}`, "utf8"))));
    if (JSON.stringify(await res.json()) !== here) different.push(name);
  }));
}

if (missing.length === names.length) {
  console.log(`::warning::${BASE} serves none of the ${names.length} items yet. Install from this repo.`);
  process.exit(0);
}
for (const n of missing) console.log(`::error::${BASE}/r/${n} is missing (404).`);
for (const n of different) console.log(`::error::${BASE}/r/${n} differs from r/${n}.`);
console.log(`${names.length - missing.length - different.length}/${names.length} items match.`);
process.exit(missing.length + different.length ? 1 : 0);
