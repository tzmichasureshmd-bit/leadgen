const fs = require("fs");
const path = require("path");

const base = path.join(__dirname, "app/(components)/(content-layout)/dashboard");

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  // Pattern: export const dynamic = "force-dynamic";\n"use client";
  const wrong = `export const dynamic = "force-dynamic";\n"use client";`;
  const right = `"use client";\nexport const dynamic = "force-dynamic";`;
  if (content.includes(wrong)) {
    content = content.replace(wrong, right);
    fs.writeFileSync(filePath, content, "utf8");
    console.log("Fixed:", path.basename(path.dirname(filePath)));
  }
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name === "page.js") fixFile(full);
  }
}

walk(base);

// Fix layouts too
const layouts = [
  path.join(__dirname, "app/(components)/layout.js"),
  path.join(__dirname, "app/(components)/(content-layout)/layout.js"),
];
for (const f of layouts) {
  if (fs.existsSync(f)) fixFile(f);
}

console.log("DONE");
