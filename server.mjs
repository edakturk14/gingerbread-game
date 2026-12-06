import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {dirname,extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT=dirname(fileURLToPath(import.meta.url));
const port=Number(process.env.PORT||5173);
const types={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript'};
const local=new Set(['index.html','style.css','main.mjs','game.mjs','levels.mjs','demo.mjs','sound.mjs',
  'art.mjs','render.mjs','actors.mjs','ui-art.mjs']);
const app=createServer(async (req,res)=>{
  if (req.method!=='GET' && req.method!=='HEAD') { res.writeHead(405,{'Allow':'GET, HEAD'}).end(); return; }
  let path;
  try { path=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)||'index.html'; }
  catch { res.writeHead(400).end(); return; }
  const file=resolve(ROOT,path), type=types[extname(file)];
  if (!type || !file.startsWith(ROOT+sep) ||
      (!local.has(path) && !/^(?:engine\/|art[-/])[\w./-]+$/.test(path)) ||
      path.split('/').some(part=>part.startsWith('.'))) {
    res.writeHead(404).end('Not found'); return;
  }
  try {
    const info=await stat(file);
    if (!info.isFile()) throw Error('Not a file');
    res.writeHead(200,{'Content-Type':`${type}; charset=utf-8`,'Content-Length':info.size,'Cache-Control':'no-store'});
    if(req.method==='HEAD') res.end();
    else createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  } catch {
    res.writeHead(404).end('Not found');
  }
});
app.on('error',error=>{
  console.error(error.code==='EADDRINUSE'?`Port ${port} is in use. Try PORT=5174 node server.mjs.`:error.message);
  process.exitCode=1;
});
app.listen(port,'127.0.0.1',()=>console.log(`Gingerbread Nights: http://localhost:${port}/`));
