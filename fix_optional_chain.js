const fs = require('fs');
const path = require('path');

// Fix optional chaining inside template literals in .next/server chunks
// Node v24 can't parse ?. inside template literals in old compiled format

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('?.')) return false;

  const orig = content;

  // Fix e?.dataVerticalStyle patterns inside template literals
  content = content.replace(/\$\{e\?\.dataVerticalStyle==/g, '${e&&e.dataVerticalStyle==');
  content = content.replace(/\$\{e\?\.dataVerticalStyle!=/g, '${e&&e.dataVerticalStyle!=');
  content = content.replace(/\$\{t\?\.active\?/g, '${t&&t.active?');
  content = content.replace(/\$\{t\?\.selected\?/g, '${t&&t.selected?');
  content = content.replace(/\$\{a\?\.active\?/g, '${a&&a.active?');
  content = content.replace(/\$\{a\?\.selected\?/g, '${a&&a.selected?');
  content = content.replace(/\$\{i\?\.active\?/g, '${i&&i.active?');
  content = content.replace(/\$\{i\?\.selected\?/g, '${i&&i.selected?');
  content = content.replace(/\$\{n\?\.active\?/g, '${n&&n.active?');
  content = content.replace(/\$\{n\?\.selected\?/g, '${n&&n.selected?');

  if (content !== orig) {
    fs.writeFileSync(filePath, content, 'utf8');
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
    } else if (e.isFile() && e.name.endsWith('.js')) {
      try {
        if (fixFile(full)) {
          console.log('Fixed:', full.replace('C:\\Users\\danie\\Desktop\\LEADGEN\\.next\\server\\', ''));
          fixed++;
        }
      } catch(err) {}
    }
  }
  return fixed;
}

const total = walkDir('C:\\Users\\danie\\Desktop\\LEADGEN\\.next\\server');
console.log('\nTotal files fixed:', total);
