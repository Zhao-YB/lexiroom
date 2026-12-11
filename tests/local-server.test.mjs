import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {createLocalServer} from '../serve.mjs';
test('local workbook is read fresh, without cache, and denied to foreign origins',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'lexiroom-test-')),file=path.join(dir,'test.xlsx');
 await writeFile(file,'synthetic-workbook-v1');
 const server=createLocalServer({wordbookPath:file}).listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port;
 try{
  let response=await fetch(base+'/.local/vocabulary.xlsx');assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(await response.text(),'synthetic-workbook-v1');
  await writeFile(file,'synthetic-workbook-v2');response=await fetch(base+'/.local/vocabulary.xlsx');assert.equal(await response.text(),'synthetic-workbook-v2');
  assert.equal((await fetch(base+'/.local/vocabulary.xlsx',{headers:{Origin:'https://unrelated.example'}})).status,403);
  assert.equal((await fetch(base+'/.local/vocabulary.xlsx',{headers:{'Sec-Fetch-Site':'cross-site'}})).status,403);
 }finally{await new Promise(resolve=>server.close(resolve));await rm(dir,{recursive:true,force:true});}
});
