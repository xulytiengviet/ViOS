import assert from 'node:assert/strict';import {idToTrits,tritsToId,pack5,unpack5,dot} from '../recipes-devtools/unkernel-web/files/trit.mjs';
for(let i=0;i<27;i++)assert.equal(tritsToId(idToTrits(i)),i);
for(let i=0;i<243;i++)assert.equal(pack5(unpack5(Uint8Array.of(i),5))[0],i);
for(let i=0;i<20;i++){const a=Array.from({length:i},(_,j)=>j%3-1);assert.deepEqual([...unpack5(pack5(a),i)],a)}
assert.equal(dot([-1,0,1],[127,-128,127]),0);assert.throws(()=>idToTrits(27));assert.throws(()=>pack5([2]));assert.throws(()=>unpack5(Uint8Array.of(243),5));assert.throws(()=>unpack5(Uint8Array.of(0),1));assert.throws(()=>dot([1],[128]));console.log('PASS: trit ABI');
