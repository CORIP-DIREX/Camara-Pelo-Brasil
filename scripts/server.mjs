import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const production = process.argv.includes('--production');
const base = production ? path.join(root,'dist') : root;
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon'};
const server = http.createServer(async(req,res)=>{
  try {
    if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405);return res.end();}
    let route = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if (route === '/') route = '/index.html';
    if (route.includes('\0') || route.includes('\\') || route.split('/').includes('..')) throw new Error('path');
    const allowed = route === '/index.html' || route === '/config.json' || /^\/(src|assets|data)\//.test(route) || (production && route==='/build-info.json');
    if (!allowed) {res.writeHead(404);return res.end('Não encontrado');}
    const publicRoute = !production && (route==='/config.json' || route.startsWith('/data/'));
    const file = path.resolve(publicRoute ? path.join(root,'public') : base, '.'+route);
    if (!file.startsWith(base+path.sep) || !(await stat(file)).isFile()) throw new Error('path');
    const content = await readFile(file);
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
    res.end(req.method==='HEAD' ? undefined : content);
  } catch {res.writeHead(404);res.end('Arquivo não encontrado.');}
});
const port = Number(process.env.PORT || 4173);
server.listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${port}`));
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
for (const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>process.exit(0)));
