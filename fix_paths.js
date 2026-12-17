const fs = require('fs');
const path = require('path');

const OLD_PATH = 'C:\\Users\\Tzmicha IT Solutions\\OneDrive\\Desktop\\Jitendra Vishwakarma\\Tzmicha LeadGen\\Tzmicha LeadGen (Core)\\Tzmicha LeadGen (Dev Tool)\\Tzmicha LeadGen';
const NEW_PATH = 'C:\\Users\\danie\\Desktop\\LEADGEN';
const BT = String.fromCharCode(96); // backtick

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('Tzmicha')) return false;

  // Replace String.raw`OLD_PATH\...` with "NEW_PATH\..."
  const rawPrefix = 'String.raw' + BT + OLD_PATH;
  let changed = false;
  let result = content;
  let pos = 0;
  while ((pos = result.indexOf(rawPrefix, pos)) !== -1) {
    const endBt = result.indexOf(BT, pos + rawPrefix.length);
    if (endBt === -1) { pos++; continue; }
    const suffix = result.substring(pos + rawPrefix.length, endBt);
    const oldFull = rawPrefix + suffix + BT;
    const newFull = '"' + NEW_PATH + suffix + '"';
    result = result.split(oldFull).join(newFull);
    changed = true;
  }

  // Also plain path replacement (non-template)
  if (result.includes(OLD_PATH)) {
    result = result.split(OLD_PATH).join(NEW_PATH);
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, result, 'utf8');
    return true;
  }
  return false;
}

function walkDir(dir) {
  let fixed = 0;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      fixed += walkDir(full);
    } else if (e.isFile() && (e.name.endsWith('.js') || e.name.endsWith('.json'))) {
      try {
        const stat = fs.statSync(full);
        if (stat.size < 10 * 1024 * 1024) { // skip files > 10MB
          if (fixFile(full)) {
            console.log('Fixed:', full.replace('C:\\Users\\danie\\Desktop\\LEADGEN\\.next\\', ''));
            fixed++;
          }
        }
      } catch(e) {}
    }
  }
  return fixed;
}

const total = walkDir('C:\\Users\\danie\\Desktop\\LEADGEN\\.next\\server');
console.log('\nTotal files fixed:', total);
