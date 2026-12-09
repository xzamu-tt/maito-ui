// Validates the live registry against the current shadcn schemas (draft-07). Run by .github/workflows/registry-schema.yml.
// Usage: npm run validate:registry   (REGISTRY_BASE overrides https://maito.dev)
import { Ajv } from "ajv";

const BASE = process.env.REGISTRY_BASE ?? "https://maito.dev";
const ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
const INDEX_SCHEMA = "https://ui.shadcn.com/schema/registry.json";

const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
};
// ajv 8 knows the http draft-07 meta-schema id only; the shadcn files name the https one.
const strip = ({ $schema, ...schema }) => schema;

const ajv = new Ajv({ strict: false, allErrors: true });
ajv.addSchema(strip(await get(ITEM_SCHEMA)), ITEM_SCHEMA);
const validateItem = ajv.getSchema(ITEM_SCHEMA);
const validateIndex = ajv.compile(strip(await get(INDEX_SCHEMA)));

const failures = [];
const check = (validate, value, label) => {
  if (!validate(value)) failures.push(`${label}: ${ajv.errorsText(validate.errors)}`);
};

const index = await get(`${BASE}/r/registry.json`);
check(validateIndex, index, "r/registry.json");
const urls = index.items.map((it) => `${BASE}/r/${it.name}.json`);
const changelog = await get(`${BASE}/r/changelog.json`);
for (const entry of changelog) urls.push(entry.url.replace(/^https?:\/\/[^/]+/, BASE));
for (const url of urls) check(validateItem, await get(url), url.slice(BASE.length + 1));

for (const f of failures) console.log(`fail  ${f}`);
console.log(failures.length ? `${failures.length} of ${urls.length + 1} file(s) fail` : `${urls.length + 1} file(s) match the shadcn schemas`);
process.exitCode = failures.length ? 1 : 0;
