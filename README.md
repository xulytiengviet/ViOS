# ViOS v0.1 — Linux in Chrome

Vietnamese Native AI Operating System · Long Ngo · MIT (new code).
[Mở ViOS](https://xulytiengviet.github.io/ViOS/) · [Nguồn upstream](https://github.com/thomas-roos/meta-unkernel).

## Phase 1
Boot Linux thật (kernel Wasm, ARM64 user space JIT), xterm terminal, processes, filesystem, IndexedDB, optional display and read-only host directory. UI có các nút shell thật và Trit Lab thực thi JS; các ứng dụng AI chưa có backend được khóa. Bản Pages ban đầu dùng image Linux upstream đã build (GZDoom demo, pin 1e6b5435a12c45d6c6b31e75e7fefe1a8294b56d), không phải image ViOS tự build. Không có model AI đi kèm. Chrome tương thích JSPI; SMP cần cross-origin isolation.

Mở trang, Boot Linux, đăng nhập user theo prompt nếu cần, thử uname -a, pwd, ls, free -m, df -h, ps. Thử tạo file bằng echo hello > ~/hello.txt, reboot và cat ~/hello.txt. Chọn thư mục host trước boot; mặc định chỉ đọc, Wisp tắt. Disk lưu theo URL image; trình duyệt có thể xóa dữ liệu. Không dùng dữ liệu nhạy cảm: upstream demo có passwordless sudo và root rỗng. Đây là sandbox phát triển.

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
