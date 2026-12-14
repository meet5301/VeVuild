import fs from "node:fs";
import path from "node:path";
import JavaScriptObfuscator from "javascript-obfuscator";

const ROOT = process.cwd();
const ANIM_DIR = path.join(ROOT, "lib", "anim");

const TARGETS = [
  ["heroKernel.src.js", "heroKernel.js"],
  ["logoKernel.src.js", "logoKernel.js"],
];

// Mild, CSP-safe settings: no eval, no selfDefending, no debugProtection, no controlFlowFlattening
const OPTIONS = {
  compact: true,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  debugProtection: false,
  disableConsoleOutput: true,
  identifierNamesGenerator: "hexadecimal",
  renameGlobals: false,
  rotateStringArray: true,
  selfDefending: false,
  simplify: true,
  splitStrings: false,
  stringArray: true,
  stringArrayEncoding: ["base64"],
  stringArrayThreshold: 0.6,
  transformObjectKeys: false,
  unicodeEscapeSequence: false,
};

for (const [srcName, outName] of TARGETS) {
  const srcPath = path.join(ANIM_DIR, srcName);
  const outPath = path.join(ANIM_DIR, outName);
  const code = fs.readFileSync(srcPath, "utf8");
  const result = JavaScriptObfuscator.obfuscate(code, OPTIONS);
  fs.writeFileSync(outPath, result.getObfuscatedCode(), "utf8");
  console.log(`Obfuscated ${srcName} -> ${outName} (${Buffer.byteLength(result.getObfuscatedCode(), "utf8")} bytes)`);
}
