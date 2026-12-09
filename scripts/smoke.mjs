import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';

const root = fileURLToPath(new URL('../', import.meta.url));
const server = spawn(process.execPath, ['serve.mjs'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let stderr = '';
server.stderr.on('data', chunk => stderr += chunk);
const started = new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('Local server did not start: ' + stderr)), 10000);
  server.once('error', error => { clearTimeout(timeout); reject(error); });
  server.once('exit', code => { clearTimeout(timeout); reject(new Error('Server exited before checks: ' + code + ' ' + stderr)); });
  server.stdout.once('data', () => { clearTimeout(timeout); resolve(); });
});

try {
  await started;
  for (const [route, type, expected] of [
    ['/', 'text/html', 'id="scene"'],
    ['/app.js', 'text/javascript', 'experience.js'],
    ['/experience.js', 'text/javascript', 'createRoom'],
    ['/vocabulary.js', 'text/javascript', 'friends-altar'],
    ['/personal-import.js', 'text/javascript', 'preparePersonalWords'],
    ['/xlsx-reader.js', 'text/javascript', 'readVocabularyXlsx'],
    ['/study-scenes.js', 'text/javascript', 'populateStudyScenes'],
    ['/room.js', 'text/javascript', 'WebGLRenderer'],
    ['/style.css', 'text/css', '.word-card'],
    ['/scenes.css', 'text/css', '.scene-chooser'],
    ['/vendor/three.module.js', 'text/javascript', 'REVISION'],
    ['/icon.svg', 'image/svg+xml', '<svg'],
  ]) {
    const response = await fetch('http://127.0.0.1:8790' + route, { signal: AbortSignal.timeout(5000) });
    assert.equal(response.status, 200, route + ' should load');
    assert.ok(response.headers.get('content-type')?.startsWith(type), route + ' should have the correct MIME type');
    assert.ok((await response.text()).includes(expected), route + ' should contain the app asset');
    console.log('PASS ' + route);
  }
  const missing = await fetch('http://127.0.0.1:8790/not-a-real-file', { signal: AbortSignal.timeout(5000) });
  assert.equal(missing.status, 404);
  console.log('PASS missing asset returns 404');
} finally {
  if (server.exitCode === null) {
    const closed = once(server, 'exit');
    server.kill();
    await closed;
  }
}
