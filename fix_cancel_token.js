const fs = require("fs");
const path = require("path");

let fixed = 0;

function fixFile(filePath) {
  let src = fs.readFileSync(filePath, "utf8");
  const orig = src;

  // 1. axios.CancelToken.source() → new AbortController()
  src = src.replace(/axios\.CancelToken\.source\(\)/g, "new AbortController()");

  // 2. cancelToken: ref.token → signal: ref.signal  (any variable name)
  src = src.replace(/cancelToken:\s*([\w.]+)\.token/g, "signal: $1.signal");

  // 3. cancelToken: cancelRef.current.token → signal: cancelRef.current.signal
  src = src.replace(/cancelToken:\s*([\w.]+)\.current\.token/g, "signal: $1.current.signal");

  // 4. { cancelToken: source.token } patterns
  src = src.replace(/\{\s*cancelToken:\s*([\w.]+)\.token\s*\}/g, "{ signal: $1.signal }");

  // 5. ref?.cancel?.("unmount") → ref?.abort?.("unmount")
  src = src.replace(/([\w.]+)\?\.cancel\?\.\("unmount"\)/g, '$1?.abort?.("unmount")');

  // 6. ref.cancel("Stopped") → ref.abort("Stopped")
  src = src.replace(/([\w.]+)\.cancel\("Stopped"\)/g, '$1.abort("Stopped")');

  // 7. ref?.cancel("Stopped") → ref?.abort("Stopped")
  src = src.replace(/([\w.]+)\?\.cancel\("Stopped"\)/g, '$1?.abort("Stopped")');

  // 8. axios.isCancel(e) → (e?.name === "AbortError" || e?.code === "ERR_CANCELED")
  src = src.replace(/axios\.isCancel\((\w+)\)/g, '($1?.name === "AbortError" || $1?.code === "ERR_CANCELED")');

  // 9. source.cancel → source.abort (any remaining .cancel calls)
  src = src.replace(/(cancelRef\.current|source)\.cancel\(/g, "$1.abort(");

  if (src !== orig) {
    fs.writeFileSync(filePath, src, "utf8");
    console.log("Fixed:", path.relative(process.cwd(), filePath));
    fixed++;
  }
}

function walk(d) {
  if (!fs.existsSync(d)) return;
  for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
    const full = path.join(d, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".js") || entry.name.endsWith(".jsx")) fixFile(full);
  }
}

walk(path.join(__dirname, "app/(components)/(content-layout)/dashboard"));
walk(path.join(__dirname, "shared/components"));

console.log(`\nDone. Fixed ${fixed} files.`);
