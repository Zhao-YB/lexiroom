import test from 'node:test';
import assert from 'node:assert/strict';
import {CATALOG_VERSION,OBJECTS,SCENES,SEED_WORDS,loadVocabulary,validWords} from '../dist/vocabulary.js';
test('all screenshot words have scenes, context and the user-provided source sentence',()=>{
 for(const word of ['altar','madcap','nibbley','detergent','crooked']){const entry=SEED_WORDS.find(w=>w.en===word);assert.ok(entry,word);assert.ok(SCENES[OBJECTS[entry.object].scene]);assert.ok(entry.context);assert.ok(entry.sourceExample);}
 assert.equal(OBJECTS[SEED_WORDS.find(w=>w.en==='altar').object].scene,'garden');
 assert.equal(OBJECTS[SEED_WORDS.find(w=>w.en==='detergent').object].scene,'laundry');
 assert.ok(validWords(SEED_WORDS));
});
test('v1 migration adds new words while keeping edits, deletions, custom words and progress',()=>{
 const original=SEED_WORDS.filter(w=>w.introduced===1&&w.id!=='seed-1').map(w=>({...w}));
 original[0].zh='我自己修改的沙发';
 original.push({id:'mine',object:'mug',en:'sip',zh:'抿一口',pos:'v.'});
 const upgraded=loadVocabulary({version:1,words:original,learned:['seed-0','mine','gone']});
 assert.equal(upgraded.words.find(w=>w.id==='seed-0').zh,'我自己修改的沙发');
 assert.ok(upgraded.words.some(w=>w.id==='mine'));
 assert.ok(!upgraded.words.some(w=>w.id==='seed-1'));
 assert.deepEqual(upgraded.learned,['seed-0','mine']);
 assert.equal(upgraded.words.filter(w=>w.introduced===2).length,6);
 assert.equal(upgraded.catalogVersion,CATALOG_VERSION);
 assert.deepEqual(loadVocabulary(upgraded),upgraded);
});
test('existing matching custom words are not duplicated by the migration',()=>{
 const upgraded=loadVocabulary({words:[{id:'custom',object:'detergent',en:'DETERGENT',zh:'我的洗衣液'}]});
 assert.equal(upgraded.words.filter(w=>w.en.toLowerCase()==='detergent').length,1);
});
test('deleted additions stay deleted once catalog v2 has been saved',()=>{
 const saved={catalogVersion:CATALOG_VERSION,words:SEED_WORDS.filter(w=>w.en!=='madcap'),learned:[]};
 assert.ok(!loadVocabulary(saved).words.some(w=>w.en==='madcap'));
});
test('export/import retains context metadata, and rejects unknown objects or malformed entries',()=>{
 assert.ok(validWords(JSON.parse(JSON.stringify(SEED_WORDS))));
 assert.ok(!validWords([{id:'bad',object:'unknown',en:'word',zh:'词'}]));
 assert.ok(!validWords([{id:'bad',object:'sofa',en:'word',zh:'词',note:{html:'bad'}}]));
 assert.ok(!validWords([SEED_WORDS[0],SEED_WORDS[0]]));
});

import {preparePersonalWords} from '../dist/personal-import.js';
test('private imports keep separate meanings and use only registered scene objects',()=>{const rows=[{en:'bright',zh:'明亮的',sourceExample:'A bright room.'},{en:'bright',zh:'聪明的',sourceExample:'A bright student.'},{en:'bright',zh:'聪明的'}];const imported=preparePersonalWords(rows);assert.equal(imported.length,2);assert.notEqual(imported[0].id,imported[1].id);assert.ok(validWords(imported));assert.equal(Object.keys(SCENES).length,8);assert.equal(SEED_WORDS.length,29);});
