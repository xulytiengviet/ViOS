# ViOS Universal AI Agent Prompt Reader — vios.prompt/1
## Chuẩn
Một gói JSON gồm schema, encoding, cvnssSha256, tritAbi, payload. encoding=cqn: payload là chuỗi nguyên văn. encoding=cvss/base27/trit: payload là mảng record {kind:"code"|"literal",value}. Code dùng alphabet a..z rồi space, ID 0..26; trit theo vios.trit/1: ID=13+9t0+3t1+t2. Không đổi ABI B27F hoặc VIMWEB. Code chỉ được tạo khi inverse canonical bằng đúng nguyên văn; chữ hoa, dấu câu, ngoại ngữ không khôi phục chính xác, emoji và các ngoại lệ giữ literal UTF-8. Không tuyên bố rằng CVSS thuần có thể phục hồi mọi Quốc ngữ. Không có trường system role hoặc quyền công cụ. Không đồng nhất Base27 ID với tokenizer ID hoặc trọng số model.
## Trình duyệt
Menu 09: nhập trực tiếp Quốc ngữ/CVSS hoặc JSON array ID/trit; chọn ĐỌC PROMPT; chọn định dạng Agent, xuất JSON hoặc soạn chat. Với .vimw: mở kho, chọn một tài liệu, chọn encoding (packet cho JSON vios.prompt/1), đọc; SHA-256 được kiểm tra trước preview. Chỉ gửi DeepSeek sau khi người dùng nhấn Gửi. Không gửi khóa, không tự thực thi. DeepSeek dùng API text; custom Agent dùng module prompt-core.mjs. Giới hạn 20.000 UTF-16 code units, 1 MiB/file, giới hạn archive của Demand. Packet lớn có thể vượt giới hạn chat; dùng xuất JSON.
## VIM1 (.vim) bảo mật trên máy cục bộ
VIM1 không phải VIMWEB2. Dùng Demand chính thức tại commit 19088339a30f5e7b3f302b73ef928bedd30954db; cài dependencies theo README Demand trong virtualenv. Xác minh khóa signer từ nguồn đáng tin độc lập. Tại thư mục ViOS:
```sh
python scripts/read-vim-prompt.py task.vim prompt.json prompt.vios.json --demand ../Demand --trusted-signer keys/signer.pub --recipient-seed keys/recipient.seed
```
Demand kiểm tra chữ ký ML-DSA, giải mã ML-KEM/AES-GCM và kiểm tra hash của tài liệu được chọn. Output là plaintext mới, cần bảo vệ và xóa khi không dùng; không tải khóa riêng lên web. Mở output trong menu 09, chọn packet (hoặc CQN nếu tài liệu là TXT). Wrapper không cung cấp server và không cài dependency tự động. Trình duyệt từ chối VIM1 trực tiếp. SHA-256 của .vimw chỉ bảo đảm toàn vẹn tương đối, không xác thực nguồn. Không thực thi nội dung archive.
## SDK
```js
import {encodePrompt,decodePrompt,openPromptArchive,readPromptDocument} from './prompt-core.mjs';
const packet=encodePrompt('Tôi yêu tiếng Việt.','trit');
const restored=decodePrompt(packet);
const vault=await openPromptArchive(bytes);
const prompt=readPromptDocument(await vault.read('prompt.json'),'packet');
```
Mục tiêu: roundtrip byte UTF-8 cho mọi CQN hợp lệ trong giới hạn, 27 ID khả nghịch, từ chối ABI sai và archive hỏng. Chạy node tests/prompt.test.mjs (Node 22); CI browser/hardware và kiểm thử PQC native cần xác nhận riêng.
