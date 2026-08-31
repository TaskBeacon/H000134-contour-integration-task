import path from 'node:path';
import {fileURLToPath} from 'node:url';
const task=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..').replaceAll('\\','/'),workspace=path.resolve(task,'..').replaceAll('\\','/'),runtime=workspace+'/psyflow-web-task134';
export default {root:runtime,cacheDir:workspace+'/tmp/at134-vitest-cache',resolve:{alias:{'psyflow-web':runtime+'/src/index.ts'}},server:{fs:{allow:[workspace]}},test:{environment:'jsdom',globals:true,include:[task+'/tests/parity.test.ts','tests/unit/stage-plugin.test.ts','tests/unit/task-settings.test.ts','tests/unit/stim-bank.test.ts','tests/unit/block-unit.test.ts','tests/unit/reducer.test.ts','tests/unit/csv.test.ts','tests/unit/image-object-fit.test.ts','tests/unit/monotonic-clock.test.ts']}};
