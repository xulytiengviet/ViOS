import assert from 'node:assert/strict';
import {encodePrompt,decodePrompt,toBase27,fromBase27,toTrit,fromTrit,decodeInput,readPromptDocument,openPromptArchive} from '../recipes-devtools/unkernel-web/files/prompt-core.mjs';
import {pack} from '../recipes-devtools/unkernel-web/files/vim-web.mjs';
const enc=new TextEncoder(), alphabet='abcdefghijklmnopqrstuvwxyz ';
assert.equal(fromBase27(toBase27(alphabet)),alphabet);
assert.equal(fromTrit(toTrit(alphabet)),alphabet);
assert.equal(decodeInput('cvss','toiy iwy vidf'),'tôi yêu việt');
assert.equal(decodeInput('base27',JSON.stringify(toBase27('toiy'))),'tôi');
assert.equal(decodeInput('trit',JSON.stringify(toTrit('toiy'))),'tôi');
for(const text of ['Tôi yêu tiếng Việt! 🌱\nJSON: {"x": 123}', 'sẽ hề mồ mộ võ', 'hoà hòa uỷ ủy', 'e\u0301\r\n  ABC', 'hello API 2026','a b c','\uFEFFtiếng Việt']){
 for(const mode of ['cqn','cvss','base27','trit']){
  const packet=encodePrompt(text,mode);
  assert.equal(decodePrompt(JSON.parse(JSON.stringify(packet))),text);
  assert.equal(readPromptDocument(enc.encode(JSON.stringify(packet)),'packet'),text)
 }
}
assert.throws(()=>fromBase27([27]));assert.throws(()=>fromTrit([0,0,2]));assert.throws(()=>fromTrit([0,1]));
assert.throws(()=>decodePrompt({...encodePrompt('tôi'),tritAbi:'bad'}));
assert.throws(()=>encodePrompt('x'.repeat(20001)));assert.throws(()=>encodePrompt('\ud800'));assert.throws(()=>readPromptDocument(Uint8Array.of(255)));
await assert.rejects(openPromptArchive(enc.encode('VIM1secure')));
const packet=encodePrompt('Tôi yêu tiếng Việt.','trit');
for(const legacyFormat of [true,false]){
 const bytes=await pack([{name:'prompt.json',bytes:enc.encode(JSON.stringify(packet))}],{mode:'fast',legacyFormat});
 const vault=await openPromptArchive(bytes);
 assert.equal(readPromptDocument(await vault.read('prompt.json'),'packet'),'Tôi yêu tiếng Việt.');
 const broken=bytes.slice();broken[12]^=1;await assert.rejects(openPromptArchive(broken));
}
console.log('PASS: prompt ABI, all 27 IDs, literal roundtrip, invalid input, VIMWEB1/2 and VIM1 rejection');
