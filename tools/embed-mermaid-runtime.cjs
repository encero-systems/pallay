// Development-only deterministic carrier emitter. Production consumes the checked-in Incan file.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src/targets/mechanisms/mermaid.js'), 'utf8');
const escaped = JSON.stringify(source).slice(1, -1);
const output = '"""Generated browser mechanism carrier; regenerate with tools/embed-mermaid-runtime.cjs."""\n\npub def mermaid_runtime() -> str:\n    return "' + escaped + '"\n';
const target = path.join(root, 'src/targets/mermaid_runtime.incn');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(target, 'utf8') !== output) throw new Error('Mermaid carrier is stale');
} else fs.writeFileSync(target, output);
