// Writes the static brand files from lib/brand/emblem.ts so they can never
// drift from the inline mark. Run after changing the emblem:
//   node scripts/build-brand.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";

const out = mkdtempSync(join(tmpdir(), "emblem-"));
execFileSync("npx", ["tsc", "lib/brand/emblem.ts", "--outDir", out, "--module", "commonjs", "--target", "es2020", "--skipLibCheck"], { stdio: "inherit" });
const { emblemSvg } = createRequire(import.meta.url)(join(out, "emblem.js"));

const mark = emblemSvg({ idPrefix: "nt", title: "M Ali Siddiqui" });
writeFileSync("app/icon.svg", mark + "\n");
writeFileSync("public/brand-mark.svg", mark + "\n");
writeFileSync("public/favicon.svg", mark + "\n");
console.log("wrote app/icon.svg, public/brand-mark.svg, public/favicon.svg", readFileSync("app/icon.svg").length, "bytes");
