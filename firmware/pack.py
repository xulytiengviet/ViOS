"""Pack PlatformIO images for the two reference boards; never flash here."""
import hashlib, json, shutil, sys
from pathlib import Path
profiles={"visensor-c3":("visensor","ESP32-C3","esp32-c3-devkitm-1",4194304),"vitrit-s3":("vitrit","ESP32-S3","esp32-s3-devkitc-1",8388608)}
p=sys.argv[1]; app,chip,board,capacity=profiles[p]
root=Path(__file__).resolve().parent
build=root/".pio"/"build"/p
out=root/"dist"/p;out.mkdir(parents=True,exist_ok=True)
framework=Path.home()/".platformio/packages/framework-arduinoespressif32/tools/partitions/boot_app0.bin"
layout=[(build/"bootloader.bin",0,0x8000),(build/"partitions.bin",0x8000,0xe000),(framework,0xe000,0x10000),(build/"firmware.bin",0x10000,0x150000)]
parts=[]
for src,offset,end in layout:
    data=src.read_bytes()
    if not data or offset+((len(data)+4095)//4096)*4096>end: raise ValueError(f"Invalid image: {src}")
    (out/src.name).write_bytes(data)
    parts.append(dict(name=src.name,offset=offset,bytes=len(data),sha256=hashlib.sha256(data).hexdigest()))
m=dict(schema="vios.firmware/1",channel="development",version="0.1.0",profile=p,app=app,chip=chip,board=board,flashBytes=capacity,tritAbi="vios.trit/1",parts=parts)
(out/"manifest.json").write_text(json.dumps(m,indent=2)+"\n",encoding="utf-8")
print(out)
