import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "assets/vendor/report");

const libraries = [
  ["node_modules/jspdf/dist/jspdf.umd.min.js", "jspdf.umd.min.js"],
  ["node_modules/jspdf-autotable/dist/jspdf.plugin.autotable.min.js", "jspdf.plugin.autotable.min.js"],
  ["node_modules/exceljs/dist/exceljs.min.js", "exceljs.min.js"]
];

await mkdir(output, { recursive: true });
for (const [source, target] of libraries) {
  await copyFile(resolve(root, source), resolve(output, target));
}

console.log(`Report libraries vendored to ${output}`);
