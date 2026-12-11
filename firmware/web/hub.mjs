import {validate,verifiedParts,chipMatches} from "./core.mjs";
const $=id=>document.getElementById(id);let checked=null,busy=false;
const log=s=>{$("log").textContent+=String(s)+"\n";};
function sync(){$("flash").disabled=busy||!checked||!$("consent").checked||!window.isSecureContext||!navigator.serial;$("verify").disabled=busy;$("manifest").disabled=busy;$("bins").disabled=busy;$("consent").disabled=busy;}
for(const id of ["manifest","bins"])$(id).onchange=()=>{checked=null;$("log").textContent="";sync();};
$("consent").onchange=sync;
try{
  const res=await fetch("./catalog.json");if(!res.ok)throw Error("Không tải được danh mục");
  const c=await res.json();const draw=()=>{$("cards").replaceChildren();for(const a of c.apps.filter(a=>!$("filter").value||a.chip.split("/").includes($("filter").value))){
    const el=document.createElement("article"),h=document.createElement("strong"),p=document.createElement("p"),s=document.createElement("small");h.textContent=a.name+" / "+a.chip;p.textContent=a.description;s.textContent=a.status==="planned"?"KẾ HOẠCH":a.id==="viflash"?"WEB PROTOTYPE":"SOURCE PROTOTYPE";el.append(h,p,s);$("cards").append(el);}};
  $("filter").onchange=draw;draw();
}catch(e){log(e.message);}
$("verify").onclick=async()=>{checked=null;busy=true;sync();$("log").textContent="";try{
  const f=$("manifest").files[0];if(!f||f.size>65536)throw Error("Chọn manifest JSON <=64 KiB");
  const m=JSON.parse(await f.text());validate(m);const parts=await verifiedParts(m,$("bins").files);checked={m,parts};log("SHA-256 OK: "+m.profile+" (không xác minh chữ ký).");
}catch(e){log(e.message);}finally{busy=false;sync();}};
$("flash").onclick=async()=>{if(busy||!checked||!$("consent").checked)return;const {m,parts}=checked;busy=true;sync();let transport=null,port=null;
  try{
    port=await navigator.serial.requestPort();
    const {ESPLoader,Transport}=await import("https://unpkg.com/esptool-js@0.7.1/bundle.js");
    transport=new Transport(port,false);
    const loader=new ESPLoader({transport,baudrate:115200,terminal:{clean(){},writeLine:log,write:log}});
    const chip=await loader.main();if(!chipMatches(chip,m.chip))throw Error("Sai chip: "+chip);
    if(loader.secureDownloadMode)throw Error("Không hỗ trợ Secure Download Mode");
    if(!confirm("Chip: "+chip+"; ghi firmware "+m.profile+"?"))return;
    const total=parts.reduce((s,p)=>s+p.data.length,0);await loader.writeFlash({fileArray:parts,flashMode:"keep",flashFreq:"keep",flashSize:"detect",eraseAll:false,compress:true,reportProgress:(i,w)=>{$("progress").value=100*(parts.slice(0,i).reduce((s,p)=>s+p.data.length,0)+w)/total;}});
    await loader.after("hard_reset");log("Ghi hoàn tất theo flasher. Cần xác nhận boot và self-test trên thiết bị.");
  }catch(e){log("LỖI: "+e.message+"; không tuyên bố cài đặt thành công.");}
  finally{if(transport)try{await transport.disconnect();}catch(e){log("Ngắt cổng: "+e.message);}else if(port?.readable)try{await port.close();}catch{}busy=false;checked=null;sync();}
};sync();
