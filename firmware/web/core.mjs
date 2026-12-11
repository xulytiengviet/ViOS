export const profiles=Object.freeze({
  "visensor-c3":{app:"visensor",chip:"ESP32-C3",board:"esp32-c3-devkitm-1",flashBytes:4194304},
  "vitrit-s3":{app:"vitrit",chip:"ESP32-S3",board:"esp32-s3-devkitc-1",flashBytes:8388608}
});
const layout=[["bootloader.bin",0,0x8000],["partitions.bin",0x8000,0xe000],["boot_app0.bin",0xe000,0x10000],["firmware.bin",0x10000,null]];
export function validate(m){
  if(!m||m.schema!=="vios.firmware/1"||m.channel!=="development"||!Object.hasOwn(profiles,m.profile))throw Error("Manifest hoặc profile không hợp lệ");
  const p=profiles[m.profile];
  for(const k of ["app","chip","board","flashBytes"])if(m[k]!==p[k])throw Error("Sai profile: "+k);
  if(m.tritAbi!=="vios.trit/1"||m.version!=="0.1.0"||!Array.isArray(m.parts)||m.parts.length!==4)throw Error("Sai ABI, version hoặc layout");
  for(let i=0;i<4;i++){
    const x=m.parts[i], [name,offset,end]=layout[i];
    if(!x||x.name!==name||x.offset!==offset||!Number.isSafeInteger(x.bytes)||x.bytes<1||offset+Math.ceil(x.bytes/4096)*4096>(end??Math.min(p.flashBytes,0x150000))||!(/^[a-f0-9]{64}$/).test(x.sha256))throw Error("Sai phân vùng: "+name);
  }
  return p;
}
export async function verifiedParts(m,files,cryptoImpl=globalThis.crypto){
  validate(m); const map=new Map();
  for(const file of files){if(map.has(file.name))throw Error("Trùng tên file");map.set(file.name,file);}
  if(map.size!==4)throw Error("Chọn đúng 4 file .bin");
  const out=[];
  for(const x of m.parts){
    const f=map.get(x.name);
    if(!f||f.size!==x.bytes)throw Error("Thiếu/sai kích thước: "+x.name);
    const data=new Uint8Array(await f.arrayBuffer());
    const sha=Array.from(new Uint8Array(await cryptoImpl.subtle.digest("SHA-256",data)),b=>b.toString(16).padStart(2,"0")).join("");
    if(sha!==x.sha256)throw Error("SHA-256 không khớp: "+x.name);
    out.push({data,address:x.offset});
  }
  return out;
}
export function chipMatches(actual,expected){return typeof actual==="string"&&(actual===expected||actual.startsWith(expected+" ")||actual.startsWith(expected+"(")||actual.startsWith(expected+"-"));}
