// SPDX-License-Identifier: MIT
// ViOS prompt ABI: use the existing CVNSS core, never infer archive trust.
import './cvnss-core.mjs';
import {idToTrits,tritsToId,ABI} from './trit.mjs';
import {CVNSS_SHA256} from './vim-codec.mjs';
import {open,MAX_ARCHIVE,MAX_DOC} from './vim-web.mjs';
export const SCHEMA='vios.prompt/1', ALPHABET='abcdefghijklmnopqrstuvwxyz ', MAX_PROMPT=20000;
const c=globalThis.CVNSSConverter, enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const modes=['cqn','cvss','base27','trit'];
const validText=s=>typeof s==='string'&&s.length<=MAX_PROMPT&&dec.decode(enc.encode(s))===s;
function code(s){check(typeof s==='string'&&s.length<=MAX_PROMPT*4&&/^[a-z ]*$/.test(s),'CVSS alphabet/limit');return s}
export function toBase27(s){return Array.from(code(s),ch=>ALPHABET.indexOf(ch))}
export function fromBase27(ids){check(Array.isArray(ids)&&ids.length<=MAX_PROMPT*4&&ids.every(n=>Number.isInteger(n)&&n>=0&&n<=26),'Base27 IDs 0..26 required');return ids.map(n=>ALPHABET[n]).join('')}
export function toTrit(s){return toBase27(s).flatMap(idToTrits)}
export function fromTrit(t){check(Array.isArray(t)&&t.length<=MAX_PROMPT*12&&t.length%3===0,'Trit length');let s='';for(let i=0;i<t.length;i+=3)s+=ALPHABET[tritsToId(t.slice(i,i+3))];return s}
export function canonical(s){return code(s).replace(/[a-z]+/g,w=>c.fromCvss(w).cqn)}
export function decodeInput(mode,value){
 check(modes.includes(mode),'Unknown encoding');
 const text=mode==='cqn'?value:canonical(mode==='cvss'?value:mode==='base27'?fromBase27(JSON.parse(value)):fromTrit(JSON.parse(value)));
 check(validText(text),'Prompt text/length');return text
}
export function encodePrompt(text,encoding='cqn'){
 check(validText(text)&&text.trim()&&modes.includes(encoding),'Empty, oversized or invalid prompt');
 const segments=[];
 if(encoding!=='cqn'){
  for(const match of text.matchAll(/[\p{L}\p{M}]+| +|[^\p{L}\p{M} ]+/gu)){
   const w=match[0];let q=null;
   if(/^ +$/.test(w))q=w;
   else if(w.length<=64&&w===w.toLowerCase()){const x=c.fromCqn(w).cvss;if(/^[a-z]+$/.test(x)&&canonical(x)===w)q=x}
   const kind=q===null?'literal':'code',value=q===null?w:q,last=segments.at(-1);
   if(last?.kind===kind)last.value+=value;else segments.push({kind,value})
  }
  for(const s of segments)if(s.kind==='code')s.value=encoding==='base27'?toBase27(s.value):encoding==='trit'?toTrit(s.value):s.value
 }
 return {schema:SCHEMA,encoding,cvnssSha256:CVNSS_SHA256,tritAbi:ABI,payload:encoding==='cqn'?text:segments}
}
export function decodePrompt(packet){
 check(packet&&packet.schema===SCHEMA&&packet.cvnssSha256===CVNSS_SHA256&&packet.tritAbi===ABI&&modes.includes(packet.encoding),'Prompt ABI mismatch');
 const {encoding,payload}=packet;let text='';
 if(encoding==='cqn')text=payload;
 else{
  check(Array.isArray(payload)&&payload.length<=MAX_PROMPT,'Prompt segments');
  let budget=0;
  for(const s of payload){
   check(s&&['literal','code'].includes(s.kind),'Unknown segment');
   const n=s.value?.length;check(Number.isSafeInteger(n)&&n>0,'Segment length');budget+=n;check(budget<=MAX_PROMPT*12,'Encoded prompt limit');
   const part=s.kind==='literal'?s.value:canonical(encoding==='cvss'?s.value:encoding==='base27'?fromBase27(s.value):fromTrit(s.value));
   check(typeof part==='string','Invalid literal');text+=part;check(text.length<=MAX_PROMPT,'Prompt limit')
  }
 }
 check(validText(text)&&text.trim(),'Empty or invalid prompt');return text
}
export function readPromptDocument(bytes,mode='cqn'){
 check(bytes instanceof Uint8Array&&bytes.length<=MAX_DOC,'Document limit');
 const text=dec.decode(bytes);
 if(mode==='packet')return decodePrompt(JSON.parse(text));
 const result=decodeInput(mode,text);check(result.trim(),'Empty prompt');return result
}
export async function openPromptArchive(bytes){
 check(bytes instanceof Uint8Array&&bytes.length<=MAX_ARCHIVE,'Archive limit');
 if(bytes.length>=4&&bytes[0]===86&&bytes[1]===73&&bytes[2]===77&&bytes[3]===49)throw Error('VIM1 bảo mật: dùng scripts/read-vim-prompt.py trên máy cục bộ để xác minh và giải mã.');
 return open(bytes)
}
