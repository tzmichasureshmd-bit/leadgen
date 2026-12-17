const fs = require('fs');

// Fix optional chaining (?.) inside template literals in .next/server/chunks/1070.js
// Node v24 CJS loader can't parse ?. inside template literals in old compiled format

function fixOptionalChainingInTemplateLiterals(content) {
  let result = '';
  let i = 0;
  let inTemplateLiteral = false;
  let templateDepth = 0;
  let exprDepth = 0;

  while (i < content.length) {
    const ch = content[i];

    if (!inTemplateLiteral) {
      if (ch === '`') {
        inTemplateLiteral = true;
        templateDepth = 1;
        exprDepth = 0;
        result += ch;
        i++;
        continue;
      }
      // Skip strings to avoid false positives
      if (ch === '"' || ch === "'") {
        const quote = ch;
        result += ch;
        i++;
        while (i < content.length) {
          const c = content[i];
          result += c;
          i++;
          if (c === '\\') { result += content[i] || ''; i++; continue; }
          if (c === quote) break;
        }
        continue;
      }
      result += ch;
      i++;
    } else {
      // Inside template literal
      if (ch === '`' && exprDepth === 0) {
        inTemplateLiteral = false;
        result += ch;
        i++;
        continue;
      }
      if (ch === '$' && content[i+1] === '{') {
        exprDepth++;
        result += ch;
        i++;
        continue;
      }
      if (ch === '{' && exprDepth > 0) {
        exprDepth++;
        result += ch;
        i++;
        continue;
      }
      if (ch === '}' && exprDepth > 0) {
        exprDepth--;
        result += ch;
        i++;
        continue;
      }
      // Inside ${...} expression - fix ?. 
      if (exprDepth > 0 && ch === '?' && content[i+1] === '.') {
        // Replace ?. with && x. pattern - but we need the variable name
        // Simple approach: just replace ?. with && (prev_var).
        // Actually safest: replace x?. with x&&x. but we don't know x
        // Use: replace ?. with ?.  -> keep as is won't work
        // Best approach for Node v24: wrap in try/catch at module level
        // Actually the issue is the PARSER not runtime - so we need syntactic fix
        // Replace ?. with a safe equivalent that parses in old CJS
        // Look back for the identifier
        let j = result.length - 1;
        while (j >= 0 && /[\w$]/.test(result[j])) j--;
        const varName = result.slice(j+1);
        if (varName) {
          // Replace varName?. with (varName==null?undefined:varName).
          result = result.slice(0, j+1) + '(' + varName + '==null?{}:' + varName + ').';
          i += 2; // skip ?.
        } else {
          result += ch;
          i++;
        }
        continue;
      }
      result += ch;
      i++;
    }
  }
  return result;
}

const filePath = 'C:\\Users\\danie\\Desktop\\LEADGEN\\.next\\server\\chunks\\1070.js';
let content = fs.readFileSync(filePath, 'utf8');
const orig = content;
content = fixOptionalChainingInTemplateLiterals(content);
if (content !== orig) {
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Fixed template literal optional chaining in 1070.js');
} else {
  console.log('No changes needed');
}
