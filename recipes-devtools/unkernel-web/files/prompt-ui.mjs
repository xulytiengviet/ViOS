// SPDX-License-Identifier: MIT
import {encodePrompt,decodeInput,readPromptDocument,openPromptArchive,MAX_PROMPT} from './prompt-core.mjs';
import {MAX_ARCHIVE,MAX_DOC} from './vim-web.mjs';
export function mountPrompt(root,onDraft){
 const el=(tag,text,attrs={})=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
 const msg=el('p','READY / Chưa có prompt.',{role:'status','aria-live':'polite'}), input=el('textarea',undefined,{rows:'5','aria-label':'Prompt đầu vào'}), preview=el('textarea',undefined,{rows:'6',readonly:'','aria-label':'Prompt đã giải mã'}), output=el('textarea',undefined,{rows:'6',readonly:'','aria-label':'Gói prompt AI'});
 const select=(label,opts)=>{const s=el('select',undefined,{'aria-label':label});for(const [v,t] of opts)s.append(el('option',t,{value:v}));return s};
 const modes=[['cqn','Quốc ngữ UTF-8'],['cvss','CVNSS4.0 canonical'],['base27','Base27 IDs (JSON array)'],['trit','Balanced trits (JSON array)']];
 const mode=select('Định dạng nhập',modes),docMode=select('Định dạng tài liệu',[['packet','vios.prompt/1 JSON'],...modes]),outMode=select('Định dạng Agent',modes),docs=select('Tài liệu trong kho',[]);
 const file=el('input',undefined,{type:'file',accept:'.vim,.vimw,.json,.txt,.md,.trit,.b27','aria-label':'Chọn tập tin prompt'});
 let vault=null,text='',packet='',busy=false;const buttons=[];
 const reset=()=>{text='';packet='';preview.value='';output.value=''};
 const render=t=>{if(!t.trim())throw Error('Prompt rỗng');text=t;preview.value=t;packet=JSON.stringify(encodePrompt(t,outMode.value));output.value=packet;msg.textContent='OK / '+t.length+' ký tự. Chưa gửi đến AI.'};
 const act=(label,fn,clear=false)=>{const b=el('button',label,{type:'button'});buttons.push(b);b.onclick=async()=>{if(busy)return;busy=true;buttons.forEach(x=>x.disabled=true);try{if(clear)reset();await fn()}catch(e){if(clear)reset();msg.textContent='ERROR / '+e.message}finally{busy=false;buttons.forEach(x=>x.disabled=false)}};return b};
 const download=()=>{if(!packet)throw Error('Chưa tạo prompt');const u=URL.createObjectURL(new Blob([packet],{type:'application/json'}));el('a',undefined,{href:u,download:'prompt.vios.json'}).click();setTimeout(()=>URL.revokeObjectURL(u),3000)};
 outMode.onchange=()=>{if(text)render(text)};
 input.oninput=()=>{if(!busy)reset()};mode.onchange=()=>{if(!busy)reset()};
 root.append(el('h3','ViOS / AI Agent Prompt Reader'),el('p','Đọc và chuyển đổi cục bộ. Nội dung tập tin không tự chạy, không tự gửi. CVSS/Base27/Trit thuần chỉ giải mã canonical; gói vios.prompt/1 giữ ngoại lệ nguyên văn.'),mode,input,
 act('[ ĐỌC PROMPT ]',()=>render(decodeInput(mode.value,input.value)),true),
 el('h3','Mở kho .vim / .vimw hoặc tài liệu'),file,docMode,
 act('[ MỞ TẬP TIN ]',async()=>{vault=null;docs.replaceChildren();const f=file.files[0];if(!f||f.size>MAX_ARCHIVE)throw Error('Chọn tập tin hợp lệ');const bytes=new Uint8Array(await f.arrayBuffer()),magic=new TextDecoder().decode(bytes.subarray(0,8));if(magic.startsWith('VIM1')||magic.startsWith('VIMWEB')||/\.vimw?$/i.test(f.name)){vault=await openPromptArchive(bytes);for(const d of vault.list())docs.append(el('option',d.name+' / '+d.size+' B',{value:d.name}));msg.textContent='Đã kiểm tra manifest. Chọn tài liệu và đọc để kiểm tra SHA-256 payload.'}else{if(bytes.length>MAX_DOC)throw Error('Document limit');render(readPromptDocument(bytes,docMode.value))}},true),
 docs,act('[ ĐỌC TÀI LIỆU ĐÃ CHỌN ]',async()=>{if(!vault||!docs.value)throw Error('Chưa chọn tài liệu');render(readPromptDocument(await vault.read(docs.value),docMode.value))},true),
 el('p','VIM1 (.vim) mã hóa: dùng công cụ Demand cục bộ theo docs/PROMPT.md; không nhập khóa riêng vào trình duyệt.'),el('h3','Quốc ngữ / kiểm tra nội dung'),preview,el('h3','Gói AI / Agent'),outMode,output,act('[ XUẤT JSON ]',download),
 act('[ SOẠN CHAT QUỐC NGỮ ]',()=>{if(!text)throw Error('Chưa có prompt');onDraft(text)}),
 act('[ SOẠN CHAT GÓI AGENT ]',()=>{if(!packet||packet.length>MAX_PROMPT)throw Error('Gói rỗng hoặc vượt giới hạn chat 20.000 ký tự; hãy xuất JSON');onDraft(packet)}),
 msg,el('p','DeepSeek nhận chuỗi văn bản, không phải tensor tam phân. Agent được huấn luyện CVNSS4.0 có thể dùng SDK để đọc trường payload. Chỉ gửi khi bạn bấm Gửi trong Chat. SHA-256 của .vimw không xác thực tác giả.'))
}
