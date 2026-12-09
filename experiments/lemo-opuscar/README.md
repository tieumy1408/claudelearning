# Thử nghiệm: lemo-opuscar — phim "Apple Secrets"

**Repo gốc:** [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) — 99 phong cách làm phim ngắn dành cho coding agent. Chọn một phong cách, kể chủ đề, agent viết code để vẽ, dựng chuyển động, đọc lời, soạn nhạc và xuất video. Không quay phim, không dùng AI tạo video: mọi khung hình là code.

![Apple Secrets — trang vẽ hoàn chỉnh](poster.jpg)

**Thử gì:** phong cách `styles/ipad-sketch/` (Tablet Sketch Explainer — như đang vẽ trên iPad: nét chì trước, tô màu lệch sau). Chủ đề: vừa vẽ quả táo vừa dạy trẻ những điều thú vị về táo.

## Kết quả

- 🎬 [`apple-secrets.mp4`](apple-secrets.mp4) — 44 giây, 1920×1080, 24 fps, lời đọc tiếng Anh, phụ đề tiếng Anh in trên hình.
- 🖼️ [`poster.jpg`](poster.jpg) — trang vẽ hoàn chỉnh.
- 📝 [`subtitles_en.srt`](subtitles_en.srt) — phụ đề rời.

Nội dung phim (dành cho trẻ 4–8 tuổi):

1. Trang giấy trống với câu hỏi *"What's inside an apple?"*
2. Vẽ quả táo: thân tròn, cuống nhỏ, chiếc lá.
3. Táo chín: tô xanh → vàng → đỏ, có dải ô màu ghi lại từng giai đoạn.
4. Cắt ngang quả táo → hạt xếp thành **ngôi sao 5 cánh**.
5. Táo có khoảng **¼ là không khí** → táo nổi trên nước.
6. Mỗi hạt có thể mọc thành **một cây táo mới**.
7. Thu nhỏ ra toàn trang, viết tiêu đề *Apple Secrets* cuối cùng.

> 🇻🇳🇬🇧 **Bản song ngữ để học từ vựng:** [vocab-vi-en/](vocab-vi-en/): kể bằng tiếng Việt, từ khóa tiếng Anh, phần ôn từ ở cuối.
>
> 🦕 **Phim song ngữ thứ hai, về khủng long:** [dino-vi-en/](dino-vi-en/)

## Mã nguồn (thư mục `source/`)

| File | Vai trò |
|---|---|
| `TREATMENT.md` | kịch bản: 3 cấu trúc cân nhắc, danh sách cảnh, lời thoại, bản đồ nhịp nhạc, âm thanh |
| `page.js` | toàn bộ trang vẽ và chuyển động camera của phim này |
| `tools/assemble.py` | ghép `page.js` vào engine vẽ chì của phong cách (lấy từ repo gốc) → `index.html` |
| `voice/lines.json` | lời đọc (giọng Kokoro `af_heart`, chạy offline) |
| `tools/cues.py` | thời gian phụ đề từ thời gian lời đọc |
| `mix.py` | âm thanh: tiếng bút chì theo từng nét vẽ, nhạc (guitar nylon, contrabass, kalimba — tổng hợp vật lý), lời đọc |
| `master.sh` | ghép hình + tiếng, chuẩn hoá −14 LUFS |
| `build.sh` | một lệnh dựng lại toàn bộ phim |
| `CREDITS` | nguồn và giấy phép của font, giọng đọc, công cụ |

Dựng lại: clone repo gốc, chép thư mục `source/` vào `films/apple-sketch/`, chạy `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps voice music`, rồi `sh films/apple-sketch/build.sh`.

## Ghi chú khi chạy trên Claude Code cloud

- Máy chủ cloud có Node 22, Python 3.13 nhưng chỉ có **ffmpeg 6.1**, trong khi `core/render/mux.sh` của repo đòi ffmpeg 7+. Không tải được bản ffmpeg 7 tĩnh, nên mình viết `master.sh` thay thế (loudnorm 2 lượt, cùng mục tiêu −14 LUFS).
- **Không tải được bộ nhạc cụ thu âm sẵn** (chúng nằm ở GitHub Releases, bị proxy chặn). Thay bằng nhạc cụ tổng hợp mô phỏng vật lý có sẵn trong repo (`core/audio/pluck.py`): vẫn đúng tinh thần "acoustic nhỏ, ấm" của phong cách.
- Phần vẽ chạy bằng Chrome headless, khoảng 1.000 khung hình; 4 worker song song là giới hạn an toàn về bộ nhớ (chạy thêm một trình duyệt nữa cùng lúc đã bị hết RAM).
- Giọng đọc được kiểm tra lại bằng nhận dạng giọng nói (Whisper): 8/8 câu khớp từng chữ.

## Nhận xét về repo

- Rất bài bản: mỗi phong cách có `STYLE.md` mô tả "luật" (vật liệu, màu, chuyển động, camera, âm thanh), cùng hướng dẫn đạo diễn (`DIRECTOR.md`) và kỹ thuật (`TECHNIQUE.md`). Agent bị buộc viết kịch bản riêng trước khi được xem code demo, nên phim không bị chép lại demo.
- Engine vẽ chì của phong cách ipad-sketch rất đẹp: nét chì bị "ăn" bởi vân giấy, lớp màu lệch khỏi nét, tô màu theo đường zigzag và có thể dừng nửa chừng.
- Ý tưởng cho dự án colorbook: chính kỹ thuật "nét trước, màu sau, đổi màu để kể chuyện" này có thể làm video ngắn quảng bá các trang tô màu.
