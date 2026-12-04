import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const script = fileURLToPath(new URL('./import_data.py', import.meta.url));
const candidates = process.env.PYTHON ? [[process.env.PYTHON, []]] : process.platform === 'win32' ? [['py', ['-3']], ['python', []]] : [['python3', []], ['python', []]];
let launched = false;
for (const [binary, prefix] of candidates) {
  const result = spawnSync(binary, [...prefix, script, ...process.argv.slice(2)], { stdio: 'inherit', env: {...process.env, PYTHONIOENCODING:'utf-8'} });
  if (result.error?.code === 'ENOENT') continue;
  launched = true;
  process.exitCode = result.status ?? 1;
  break;
}
if (!launched) { console.error('Python não encontrado. Instale Python 3.10+ e execute: python -m pip install -r requirements.txt'); process.exitCode = 1; }
