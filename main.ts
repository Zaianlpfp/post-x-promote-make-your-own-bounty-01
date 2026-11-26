// post-x-promote-make-your-own-bounty-01: copies POST.json to the output directory.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

const repoRoot = process.cwd();
const postPath = join(repoRoot, "POST.json");
if (!existsSync(postPath)) {
  fail("POST.json not found in the repository root");
}

let raw: Buffer;
try {
  raw = readFileSync(postPath);
} catch (err) {
  fail(`cannot read POST.json: ${err instanceof Error ? err.message : String(err)}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString("utf8"));
} catch {
  fail("POST.json is not valid JSON");
}

if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  fail('POST.json must be a JSON object like {"url": "https://x.com/<handle>/status/<id>"}');
}

const url = (parsed as Record<string, unknown>).url;
if (typeof url !== "string" || !/^https:\/\/x\.com\/[^/\s]+\/status\/\d+$/.test(url)) {
  fail('POST.json "url" must be one X post address: https://x.com/<handle>/status/<digits>');
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "POST.json");
copyFileSync(postPath, outPath);
console.error(`copied POST.json (${url}) to ${outPath}`);
