import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Script } from "node:vm";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "dist/server/index.js");
const manifestPath = resolve(projectRoot, "dist/.openai/hosting.json");

const [source, manifest] = await Promise.all([
  readFile(workerPath, "utf8"),
  readFile(manifestPath, "utf8"),
]);
JSON.parse(manifest);

// A data URL forces ESM parsing even though the generated output has no package.json.
const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const workerModule = await import(moduleUrl);
assert.equal(
  typeof workerModule.default?.fetch,
  "function",
  `${pathToFileURL(workerPath)} must export default.fetch`,
);

console.log("Artifact is valid ESM and exports default.fetch");
const page = await workerModule.default.fetch(new Request('https://trioplan.test/'), {});
assert.equal(page.status, 200);
const html = await page.text();
assert.ok(html.includes('TrioPlan'));
assert.match(html, /name="date" type="date" min="\d{4}-\d{2}-\d{2}"/, 'Server renders a date-picker minimum');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, 1, 'One embedded application script');
new Script(scripts[0][1]);
assert.ok(!html.includes('/* APP_SCRIPT */'), 'Client placeholder was replaced');
const health = await workerModule.default.fetch(new Request('https://trioplan.test/api/health'), {});
assert.equal((await health.json()).configured, false);
console.log('Embedded client parses; homepage and unconfigured health respond correctly.');
