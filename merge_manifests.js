const fs = require("fs");
const path = require("path");

const newBase = path.join(__dirname, ".next");
const oldBase = path.join(__dirname, "MAIN CODE- BACKUP_ZIP FILE", ".next");

// 1. Merge app-path-routes-manifest.json
const newAppPaths = JSON.parse(fs.readFileSync(path.join(newBase, "app-path-routes-manifest.json"), "utf8"));
const oldAppPaths = JSON.parse(fs.readFileSync(path.join(oldBase, "app-path-routes-manifest.json"), "utf8"));
// Add only API routes from old
for (const [k, v] of Object.entries(oldAppPaths)) {
  if (k.includes("/api/")) newAppPaths[k] = v;
}
fs.writeFileSync(path.join(newBase, "app-path-routes-manifest.json"), JSON.stringify(newAppPaths, null, 2));
console.log("Merged app-path-routes-manifest.json");

// 2. Merge routes-manifest.json
const newRoutes = JSON.parse(fs.readFileSync(path.join(newBase, "routes-manifest.json"), "utf8"));
const oldRoutes = JSON.parse(fs.readFileSync(path.join(oldBase, "routes-manifest.json"), "utf8"));
// Add API dynamic routes
if (!newRoutes.dynamicRoutes) newRoutes.dynamicRoutes = [];
for (const r of (oldRoutes.dynamicRoutes || [])) {
  if (r.page && r.page.includes("/api/")) newRoutes.dynamicRoutes.push(r);
}
// Add API static routes
if (!newRoutes.staticRoutes) newRoutes.staticRoutes = [];
for (const r of (oldRoutes.staticRoutes || [])) {
  if (r.page && r.page.includes("/api/")) newRoutes.staticRoutes.push(r);
}
fs.writeFileSync(path.join(newBase, "routes-manifest.json"), JSON.stringify(newRoutes));
console.log("Merged routes-manifest.json");

// 3. Merge server/app-paths-manifest.json
const newServerAppPaths = JSON.parse(fs.readFileSync(path.join(newBase, "server", "app-paths-manifest.json"), "utf8"));
const oldServerAppPaths = JSON.parse(fs.readFileSync(path.join(oldBase, "server", "app-paths-manifest.json"), "utf8"));
for (const [k, v] of Object.entries(oldServerAppPaths)) {
  if (k.includes("/api/")) newServerAppPaths[k] = v;
}
fs.writeFileSync(path.join(newBase, "server", "app-paths-manifest.json"), JSON.stringify(newServerAppPaths, null, 2));
console.log("Merged server/app-paths-manifest.json");

// 4. Copy webpack-runtime.js from old (needed by API chunks)
const oldWR = path.join(oldBase, "server", "webpack-runtime.js");
const newWR = path.join(newBase, "server", "webpack-runtime.js");
if (fs.existsSync(oldWR)) {
  // Append old webpack runtime modules to new one
  console.log("webpack-runtime already exists in new build, keeping new one");
}

console.log("DONE - All manifests merged");
