import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
const script = fileURLToPath(new URL('./import_data.py', import.meta.url));
let local={};
try {local=JSON.parse(await readFile(new URL('../data/config/source.local.json',import.meta.url),'utf8'));}
catch(error) {if(error.code!=='ENOENT')throw error;}
const python=process.env.PYTHON||local.python;
const candidates = python ? [[python, []]] : process.platform === 'win32' ? [['py', ['-3']], ['python', []]] : [['python3', []], ['python', []]];
let launched = false;
for (const [binary, prefix] of candidates) {
  const result = spawnSync(binary, [...prefix, script, ...process.argv.slice(2)], { stdio: 'inherit', env: {...process.env, PYTHONIOENCODING:'utf-8'} });
  if (result.error?.code === 'ENOENT') continue;
  if (result.error)console.error(`Não foi possível executar Python: ${result.error.message}`);
  launched = true;
  process.exitCode = result.status ?? 1;
  break;
}
if (!launched) { console.error('Python não encontrado. Instale Python 3.10+ e execute: python -m pip install -r requirements.txt'); process.exitCode = 1; }
