# ViOS v1.1 — ViOS Micro / Vietnamese AI Workspace

Vietnamese Native AI Operating System · Long Ngo · MIT (new code).
[Mở ViOS](https://xulytiengviet.github.io/ViOS/) · [Nguồn upstream](https://github.com/thomas-roos/meta-unkernel).

## Reference hardware: Orange Pi Zero 3 / 4 GB

[Hardware profile](hardware/orangepi-zero3-4gb.json) · [Install and acceptance](docs/MICRO.md). Micro runs local Chromium kiosk on Armbian Debian ARM64; no guest boot. Terminal-style UI and offline local apps. Native shell outside Web. Physical validation pending.

## Phase 1
Boot Linux thật (kernel Wasm, ARM64 user space JIT), xterm terminal, processes, filesystem, IndexedDB, optional display and read-only host directory. UI có shell thật, Trit Lab và các ứng dụng browser cục bộ. DeepSeek dùng API trực tiếp do người dùng cấu hình. Bản Pages ban đầu dùng image Linux upstream đã build (GZDoom demo, pin 1e6b5435a12c45d6c6b31e75e7fefe1a8294b56d), không phải image ViOS tự build. Không có model AI đi kèm. Chrome tương thích JSPI; SMP cần cross-origin isolation.

Mở trang, Boot Linux, đăng nhập user theo prompt nếu cần, thử uname -a, pwd, ls, free -m, df -h, ps. Thử tạo file bằng echo hello > ~/hello.txt, reboot và cat ~/hello.txt. Chọn thư mục host trước boot; mặc định chỉ đọc, Wisp tắt. Disk lưu theo URL image; trình duyệt có thể xóa dữ liệu. Không dùng dữ liệu nhạy cảm: upstream demo có passwordless sudo và root rỗng. Đây là sandbox phát triển.

## Desktop v1.1
- Máy tính: bốn phép toán cục bộ, kiểm tra số hữu hạn và chia cho 0.
- Notepad: mở TXT/MD/CSV/JSON UTF-8, tự lưu cục bộ, tải xuống, chuyển đoạn chọn sang AI để người dùng gửi.
- PDF Reader: chọn file cục bộ và mở bằng trình xem PDF Chrome (khung hoặc tab mới); không upload, chưa OCR/trích xuất AI.
- Lịch: lịch tháng, ngày hiện tại, sự kiện cục bộ, xuất JSON; không đồng bộ Google Calendar hay nhắc nền.
- Sticky Notes: nhiều ghi chú, tự lưu, xóa có xác nhận, xuất JSON.
- DeepSeek: API chính thức https://api.deepseek.com/chat/completions, deepseek-flash / deepseek-v4-pro; chat, hủy yêu cầu, xuất JSON, cấu hình model. Key chỉ trong RAM tab, không lưu key. API có thể tính phí; kết nối phụ thuộc CORS/mạng/key. Demo chính thức https://cdn.deepseek.com/chat-demo mở tab riêng. 
- Harness: function calling tối đa 3 vòng; allowlist read_notepad, replace_notepad, create_note, get_local_date. Mỗi công cụ cần xác nhận; không shell, không truy cập file host, không truyền key cho model. Dữ liệu tool được duyệt đi tới DeepSeek. Chat dùng non-streaming và thinking disabled. 
- Các ứng dụng browser dùng localStorage riêng, không cần boot Linux; dữ liệu không nằm trong guest disk. Bản Pages không bảo đảm cache ngoại tuyến sau reload; xuất bản sao để phòng mất dữ liệu.
- Phiên bản 1.0 là mốc tính năng desktop; image ViOS Nano tự build, boot E2E và inference TriNet/BitNet vẫn cần nghiệm thu. Demo upstream có root rỗng và sudo không mật khẩu; không dùng cho dữ liệu nhạy cảm.
- Kiểm thử: node tests/apps.test.mjs (mock API, không gọi mạng). CI kiểm tra JS/C reference.

## Build image Yocto ViOS
Theo [hướng dẫn upstream](https://github.com/thomas-roos/meta-unkernel/blob/530341516fce875fa35b9dd7444c426f518e2d5b/README.md), dùng bitbake-setup.conf.json trong checkout ViOS, chọn unkernel machine/unkernel. Trên Linux build host:
```sh
bitbake vios-image-nano
# từ repo ViOS:
scripts/serve.py /path/to/build/tmp/deploy/images/unkernel
# mở /unkernel-web/?image=../vios-image-nano-unkernel.rootfs.erofs
```
Recipe mới chưa build trong phiên này. Image này thêm procps/coreutils và CLI vios-trit. Trong guest:
```sh
vios-trit selftest
vios-trit id 13
```
Phát hành image bằng scripts/publish-pages.sh <deploy-dir> vios-image-nano (script upstream force-push gh-pages; chạy có chủ đích, không dùng tự động).

## Ternary ABI
[compatibility.json](compatibility.json) mô tả ánh xạ Base27 TriNet (a-z, khoảng trắng; ID 0..26; trit MSB 9,3,1, lệch 13), pack 5 trit/byte, dot ternary × int8. Không thay bảng mã CVNSS4.0, không thay CPU Linux. Pack5 của ViOS không tương thích trực tiếp GGUF/I2_S/TL1/TL2. TriNet dùng converter riêng có SHA-256; cần cấp file hợp lệ. BitNet.cpp phải build ARM64 baseline và kiểm thử dưới kwemu; không giả định mọi NEON dotprod/SVE hay GPU tương thích. Có thể chạy backend native bên ngoài guest, nhưng cần bridge được cấp quyền. Không tự tải model.

Kiểm thử reference:
```sh
node tests/trit.test.mjs
cc -std=c11 -Wall -Wextra -Werror recipes-core/vios-trit/files/vios-trit.c -o /tmp/vios-trit
/tmp/vios-trit selftest
```
Nguồn gốc: meta-unkernel Thomas Roos (MIT), unkernel / Linux (GPL và MIT theo thành phần), xterm.js và các thành phần khác giữ giấy phép. Tài liệu gốc xem docs/UPSTREAM.md. CVNSS4.0 do Kiều Trường Lâm và Trần Tư Bình đồng sáng tác; ViOS không tái cấp phép converter độc quyền.

## vim / Archive Studio
Ứng dụng số 08 dùng chung lõi [Demand](https://github.com/xulytiengviet/Demand/tree/02766075d84255c3345d45ddae9d7beb033fd51e), ABI vim.web/1. Chọn nhiều file, nén lossless, tải .vimw, mở lại và tải từng file gốc, tìm kiếm UTF-8 không dấu, xác minh SHA-256. Không tải dữ liệu lên mạng. .vimw không mã hóa/chữ ký; không nhầm với VIM1 (.vim) PQC. Chuyển bằng vim_web_bridge.py trên máy có SDK Demand và khóa tin cậy. Không tự động chuyển file cho DeepSeek hay guest Linux; không thay đổi vios.trit/1. Giới hạn 1 MiB/file, 16 MiB tổng. [Định dạng](https://github.com/xulytiengviet/Demand/blob/02766075d84255c3345d45ddae9d7beb033fd51e/docs/VIMWEB1.md). Chromium secure context. Cần kiểm thử thiết bị vật lý.

## ViStream — Resource Gateway

ViOS launcher opens [ViStream Studio](https://xulytiengviet.github.io/stream/) in Web mode, and http://127.0.0.1:8766/studio/ in local Micro mode. Install the optional service on the ARM64 Linux host:

```sh
git clone https://github.com/xulytiengviet/stream.git
cd stream
bash scripts/install-vios.sh
```

Separate user service, loopback only; read the token privately from ~/.config/vistream/token and enter it in local Studio. No token in URL or sent to DeepSeek. No shell bridge or new guest dependencies. REST/MCP use v1; Trit ABI and CVNSS4.0 unchanged. Physical ARM64 validation pending. [Integration guide](https://github.com/xulytiengviet/stream/blob/main/docs/VIOS.md).

## vim adaptive VIMWEB2
Shared Demand core pinned at 97b92be76d901b6af797ba19b8bed44d856f7879; compatible with old .vimw. FAST/ BALANCED/ DEEP, B27F records (not B27N), CVNSS lossless inverse check, exact ViOS trit ABI pack5, compressed manifest and explicit actual savings. No reduction guarantee. .vimw remains integrity-only; native PQC bridge in Demand. [VIMWEB2 format](https://github.com/xulytiengviet/Demand/blob/97b92be76d901b6af797ba19b8bed44d856f7879/docs/VIMWEB2.md). No data sent to AI. Converter stays Apache-2.0; see CVNSS-LICENSE.


## ViSpeech / BoxSpeech (research)
Ứng dụng 10 mở [BoxSpeech Studio](https://github.com/xulytiengviet/BoxSpeech/blob/main/VISPEECH.md). ViOS Micro tại 127.0.0.1:8765/?profile=micro mở runtime tùy chọn tại 127.0.0.1:8767. Cài đặt riêng BoxSpeech và trọng số cục bộ; không gửi âm thanh đến DeepSeek. Notepad nhập JSON `vios.speech/1` bằng nút Nhập ViSpeech JSON. Chrome WASM cần build runtime; Pages mô phỏng nếu chưa có runtime. Giữ nguyên giới hạn giấy phép upstream phi thương mại. Không phải ASR tam phân native. ARM64 chưa đo thực tế.

## ViOS Firmware Hub (development 0.1.0)

[App Store / ViFlash](https://xulytiengviet.github.io/ViOS/firmware/) · [SOP và firmware source](firmware/README.md). ViOS Nano (C3) / Edge (S3), catalog 20 module, two reference source builds, local SHA-256 package validation and experimental Web Serial flashing. No production binary, signed release, OTA or hardware acceptance claimed. Existing desktop and ABI unchanged.
