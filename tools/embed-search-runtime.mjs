// Embed reviewed generic target mechanisms; no Python build dependency.
import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL('src/targets/mechanisms/'+name+'.js',root),'utf8');
const [source,selection,session,client,worker,activity]=await Promise.all(['search','search-selection','search-session','search-client','search-worker','component-activity'].map(read));
await writeFile(new URL('src/targets/search_runtime.incn',root),`"""Generated search targets; edit mechanisms/search*.js and run tools/embed-search-runtime.mjs."""
from markdown.search_unicode_data import search_unicode_json, search_unicode_identity
from targets.web import quote


pub def search_runtime() -> str:
    """Emit the evaluator and exactly the native normalization data for the worker."""
    return "globalThis.PallaySearchUnicode="+search_unicode_json()+";globalThis.PallaySearchUnicodeIdentity="+quote(search_unicode_identity())+";\\n"+${JSON.stringify(selection)}+${JSON.stringify(source)}


pub def search_client() -> str:
    """Emit small bindings and lifecycle transitions, without corpus evaluation."""
    return ${JSON.stringify(selection)}+${JSON.stringify(session)}+${JSON.stringify(activity)}+${JSON.stringify(client)}


pub def search_worker() -> str:
    """Emit same-origin loading and byte validation around the shared evaluator."""
    return ${JSON.stringify(worker)}
`);
