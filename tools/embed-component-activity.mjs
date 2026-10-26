// Embed the generic observation mechanism, without changing application semantics.
import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const code=await readFile(new URL('src/targets/mechanisms/component-activity.js',root),'utf8');
await writeFile(new URL('src/targets/component_activity_runtime.incn',root),`"""Generated component observation target; run tools/embed-component-activity.mjs."""\n\npub def component_activity_runtime() -> str:\n    return ${JSON.stringify(code)}\n`);
