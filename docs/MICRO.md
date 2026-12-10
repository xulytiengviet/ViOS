# ViOS Micro / Orange Pi Zero 3 4 GB

Reference: [hardware profile](../hardware/orangepi-zero3-4gb.json). H618 Cortex-A53 4 cores up to 1.5 GHz, 4 GB LPDDR4 shared with GPU, Mali-G31 MP2, microSD 64 GB recommended, USB-C 5 V/3 A, micro HDMI 1080p/720p. 15 W is supply rating, not measured power.

Install [Armbian](https://www.armbian.com/orange-pi-zero-3/) Debian ARM64 XFCE (community board support), create non-root desktop user and verify HDMI/network. From desktop terminal (install git if missing):
```sh
git clone --depth 1 https://github.com/xulytiengviet/ViOS.git
cd ViOS
bash scripts/install-micro.sh
~/.local/bin/vios-micro
```
XFCE autostart opens kiosk at login; configure OS auto-login separately only if physical security permits. Alt+F4 exits kiosk. Localhost offline after installation except API/external links; separate localStorage from hosted Pages, export backups before migration. No guest image download in Micro profile. Host terminal outside web sandbox; loopback static server, no shell API. Keep port 8765 private; Chromium sandbox enabled. Update by pulling main and rerunning script with kiosk closed; revert by removing autostart entry and disabling user service. No forced GPU acceleration.

Web guest boot explicit, default 1 vCPU max 2, display/GPU off, lazy SDK load. Existing vios.trit/1 unchanged; CVNSS4.0 converter not bundled; TriNet and BitNet inference not verified, ARMv8-A baseline, no assumed dotprod/SVE, no physical ternary.

Targets only: cold boot <=30 s, idle system RAM <=1 GiB, light app open <=1 s. Measure physical board: HDMI, Wi-Fi, PDF, notes, AI, offline reload, reboot persistence, thermal and sandbox/port binding. Record kernel/Chromium version and latency. No tested .img release.

Expansion: file manager, dictionary/CVNSS4.0 converter (licensed and SHA-256 pinned), CSV viewer, offline search, audio recorder, permissioned GPIO service, TriNet/ViNano and BitNet backend. No generic shell bridge.

## ViStream — Resource Gateway

ViOS launcher opens [ViStream Studio](https://xulytiengviet.github.io/stream/) in Web mode, and http://127.0.0.1:8766/studio/ in local Micro mode. Install the optional service on the ARM64 Linux host:

```sh
git clone https://github.com/xulytiengviet/stream.git
cd stream
bash scripts/install-vios.sh
```

Separate user service, loopback only; read the token privately from ~/.config/vistream/token and enter it in local Studio. No token in URL or sent to DeepSeek. No shell bridge or new guest dependencies. REST/MCP use v1; Trit ABI and CVNSS4.0 unchanged. Physical ARM64 validation pending. [Integration guide](https://github.com/xulytiengviet/stream/blob/main/docs/VIOS.md).
