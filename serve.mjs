import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(import.meta.dirname,'dist');
const defaultWorkbook=process.env.LEXIROOM_WORDBOOK||path.resolve(import.meta.dirname,'..','句乐部生词本.xlsx');
export function createLocalServer({wordbookPath=defaultWorkbook}={}){
 return http.createServer((req,res)=>{
  const host=req.headers.host||'';
  if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)){res.writeHead(403).end('Local access only');return;}
  const origin=req.headers.origin;
  if(origin&&origin!=='http://'+host||req.headers['sec-fetch-site']==='cross-site'){res.writeHead(403).end('Same-origin access only');return;}
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://'+host).pathname);}catch{res.writeHead(400).end('Bad request');return;}
  res.setHeader('X-Content-Type-Options','nosniff');
  if(pathname==='/.local/vocabulary.xlsx'){
   res.setHeader('Cache-Control','no-store');
   fs.readFile(wordbookPath,(err,data)=>{if(err){res.writeHead(404).end('Local vocabulary workbook not found');return;}res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');res.end(data);});return;
  }
  let file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403).end();return;}
  if(file===root||fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end('Not found');return;}res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','css':'text/css; charset=utf-8','svg':'image/svg+xml'})[file.split('.').pop()]||'application/octet-stream');res.end(data);});
 });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||8790),url='http://localhost:'+port;
 const open=async()=>{if(!process.argv.includes('--open')||process.platform!=='win32')return;try{await new Promise((resolve,reject)=>{const browser=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',"Start-Process -FilePath '"+url+"'"],{windowsHide:true,stdio:'ignore'});browser.once('error',reject);browser.once('exit',code=>code===0?resolve():reject(Error('浏览器启动失败，代码 '+code)));});console.log('已打开浏览器；若未显示，请手动访问 '+url);}catch(error){console.error(error.message+'。请手动打开 '+url);process.exitCode=1;}};
 createLocalServer().listen(port,'127.0.0.1',()=>{console.log('Lexiroom: '+url);open();}).on('error',error=>{if(error.code==='EADDRINUSE'&&process.argv.includes('--open')){console.log('本地服务已在运行：'+url);open();}else{console.error(error.message);process.exitCode=1;}});
}
