import test from 'node:test';
import assert from 'node:assert/strict';
import {describeWordInteraction,dancerPose} from '../dist/word-interactions.js';

test('a shared character plays different motions for different active words',()=>{
 const words=['madcap','stomp','clenching','strew','reckless','rambunctious','maneuver','snort','belch'];
 const effects=words.map(en=>describeWordInteraction({object:'dancer',en}));
 assert.ok(effects.every(result=>result.kind==='gesture'));
 assert.equal(new Set(effects.map(result=>result.effect)).size,words.length);
 assert.equal(new Set(effects.map(result=>JSON.stringify(dancerPose(result.effect,.46)))).size,words.length);
 for(const result of effects)for(const t of [0,1])assert.ok(Object.values(dancerPose(result.effect,t)).every(value=>Math.abs(value)<1e-10));
});

test('sharing a prop does not reuse an unrelated verb animation',()=>{
 assert.equal(describeWordInteraction({object:'mug',en:'drink'}).kind,'action');
 assert.equal(describeWordInteraction({object:'mug',en:'mug'}).kind,'object');
 assert.deepEqual(describeWordInteraction({object:'sofa',en:'reluctant',zh:'不情愿的'}),{kind:'context'});
 assert.equal(describeWordInteraction({object:'dancer',en:'quiet',zh:'安静'}).kind,'context');
 assert.notDeepEqual(describeWordInteraction({object:'living-glass',en:'coaster'}).point,describeWordInteraction({object:'living-glass',en:'condensation'}).point);
});
