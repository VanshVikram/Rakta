const fs = require('fs');
const path = require('path');
try {
  let content = fs.readFileSync('lint.json', 'utf16le');
  content = content.replace(/^\uFEFF/, '');
  const items = JSON.parse(content);
  for (const item of items) {
    if (item.errorCount > 0 || item.warningCount > 0) {
      console.log(item.filePath);
      item.messages.forEach(msg => {
        console.log(`  - [${msg.severity === 2 ? 'ERROR' : 'WARN'}] ${msg.message} (${msg.ruleId}) @ line ${msg.line}`);
      });
    }
  }
} catch (err) {
  console.error(err);
}
