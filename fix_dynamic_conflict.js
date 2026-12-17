const fs = require("fs");
const path = require("path");

const dirs = [
  path.join(__dirname, "app"),
  path.join(__dirname, "shared"),
];

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const original = content;
  // If file has both export const dynamic AND import dynamic from next/dynamic
  if (content.includes('export const dynamic =') && content.includes('import dynamic from "next/dynamic"')) {
    content = content.replace('import dynamic from "next/dynamic"', 'import loadDynamic from "next/dynamic"');
    // Replace all usages: dynamic(() => but not export const dynamic
    content = content.replace(/(?<!export const )dynamic\(\(/g, "loadDynamic((");
    content = content.replace(/(?<!export const )dynamic\(async/g, "loadDynamic(async");
    if (content !== original) {
      fs.writeFileSync(filePath, content, "utf8");
      console.log("Fixed dynamic conflict:", path.relative(__dirname, filePath));
    }
  }
  // Also fix @/shared imports in shared/ files (they should use relative paths)
  if (filePath.includes(path.join("shared")) && content.includes('"@/shared/')) {
    content = content.replace(/"@\/shared\//g, '"../../');
    // But this is too broad, skip for now
  }
}

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory() && !["node_modules", ".next"].includes(e.name)) walk(full);
    else if (e.name.endsWith(".js") || e.name.endsWith(".jsx")) fixFile(full);
  }
}

dirs.forEach(walk);
console.log("DONE");
