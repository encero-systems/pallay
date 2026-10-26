// Embed the reviewed generic target mechanism; no Python build dependency.
import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const source=await readFile(new URL('src/targets/mechanisms/search.js',root),'utf8');
await writeFile(new URL('src/targets/search_runtime.incn',root),'"""Generated static-search target; edit mechanisms/search.js and run tools/embed-search-runtime.mjs."""\nfrom markdown.search_unicode_data import search_unicode_json, search_unicode_identity\nfrom targets.web import quote\n\n\npub def search_runtime() -> str:\n    """Emit generic browser evaluation with exactly the native normalization data."""\n    return "globalThis.PallaySearchUnicode="+search_unicode_json()+";globalThis.PallaySearchUnicodeIdentity="+quote(search_unicode_identity())+";\\n"+'+JSON.stringify(source)+'\n');
