/**
 * Zero-dependency verification script for CWS Communication Analytics Dashboard.
 * Run: node checks/verify.mjs
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const sampleJson = JSON.parse(
  fs.readFileSync(path.join(root, "data", "sample-cws-export.json"), "utf8")
);
if (!sampleJson.summary || !Array.isArray(sampleJson.platforms) || sampleJson.platforms.length !== 8) {
  throw new Error("Invalid sample-cws-export.json structure");
}

const sandbox = { window: {}, console };
sandbox.window = sandbox;

for (const rel of ["js/data-config.js", "js/privacy.js", "js/connectors.js"]) {
  const code = fs.readFileSync(path.join(root, rel), "utf8");
  vm.runInNewContext(code, sandbox, { filename: rel });
}

const csvText = fs.readFileSync(path.join(root, "data", "sample-manual-import.csv"), "utf8");
const imported = sandbox.CWSConnectors.importManualFile(csvText, "sample-manual-import.csv");

if (imported.totalRows !== 6) {
  throw new Error(`Expected 6 imported rows, got ${imported.totalRows}`);
}
if (!imported.strippedFields.includes("donor_name") || !imported.strippedFields.includes("donor_email")) {
  throw new Error(`Expected donor_name & donor_email to be stripped, got: ${imported.strippedFields.join(", ")}`);
}
if (imported.geoAudit.suppressedGroupCount !== 1) {
  throw new Error(`Expected 1 small geo group (<5) suppressed, got ${imported.geoAudit.suppressedGroupCount}`);
}

const serialized = JSON.stringify(imported.platforms) + JSON.stringify(imported.campaigns);
if (serialized.includes("Redacted") || serialized.includes("example.invalid")) {
  throw new Error("Donor PII leaked into parsed dashboard output");
}

console.log(
  `Verified OK: ${sandbox.CWS_INITIAL_STATE.measures.length} measures, ` +
    `${sandbox.CWS_INITIAL_STATE.platforms.length} platforms, ` +
    `${imported.strippedFields.length} PII columns stripped, ` +
    `${imported.geoAudit.suppressedGroupCount} small geo bucket suppressed.`
);
