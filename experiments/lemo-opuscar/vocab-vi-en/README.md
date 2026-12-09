# Apple Secrets: bản song ngữ học từ vựng (Việt + Anh)

![Trang vẽ hoàn chỉnh, có từ tiếng Anh và nghĩa tiếng Việt](poster.jpg)

🎬 [`apple-vocab.mp4`](apple-vocab.mp4): 1 phút 39 giây, 1920×1080, 24 fps, −14 LUFS · 📝 [`subtitles_vi-en.srt`](subtitles_vi-en.srt)

Làm từ phim [Apple Secrets](../README.md) tiếng Anh, chuyển thành video cho **trẻ em Việt Nam học từ vựng tiếng Anh**.

## Cách học trong phim

**Phần chính (0:00–0:52):** cô giáo kể bằng **tiếng Việt** trong khi vẽ. Mỗi khi xuất hiện một thứ quan trọng, có một giọng **tiếng Anh** đọc từ đó ngay sau câu tiếng Việt:

> "Mình cùng vẽ một quả táo nhé." → **"Apple."**

Phụ đề có hai dòng: dòng dưới là câu đang đọc, dòng trên là từ khóa gần nhất (*Apple = quả táo*), ở lại màn hình đến khi có từ mới.

**Phần ôn tập (0:52–1:39):** "Cùng nhắc lại từ mới nhé!". Camera đi lần lượt tới từng hình trên trang. Với mỗi từ:

1. đọc **tiếng Anh**, từ được viết tay bên cạnh hình;
2. đọc **nghĩa tiếng Việt**, viết bằng màu cam;
3. đọc **tiếng Anh lần nữa** và gạch chân, có khoảng lặng ngắn để bé đọc theo.

Cuối cùng là "Giỏi lắm!" và thu nhỏ ra toàn trang.

**9 từ:** apple (quả táo) · leaf (chiếc lá) · green (màu xanh lá) · yellow (màu vàng) · red (màu đỏ) · star (ngôi sao) · water (nước) · seed (hạt) · tree (cái cây)

## Giọng đọc

| Ngôn ngữ | Công cụ | Ghi chú |
|---|---|---|
| Tiếng Việt | edge-tts, giọng Microsoft `vi-VN-HoaiMyNeural` | Miễn phí nhưng cần internet (dịch vụ của Microsoft). Kokoro không hỗ trợ tiếng Việt. Nếu dùng thương mại, nên đọc điều khoản của Microsoft. |
| Tiếng Anh | Kokoro `af_heart`, chạy offline | Kokoro luôn phát ra một âm "ơ" nhỏ ở đầu câu, nên một từ đứng riêng ("Seed.") nghe thành "a seed". Cách sửa (`tools/words.py`): đọc "Okay. Seed." rồi cắt bỏ phần trước khoảng lặng. |

Đã kiểm tra bằng Whisper (mô hình `medium`): 9/9 từ tiếng Việt và 9/9 từ tiếng Anh nghe đúng. Câu tiếng Việt đúng hết sau khi đổi "ôn lại" (bị nghe thành "ôm lại") thành "nhắc lại".

## Kỹ thuật

- **Một dòng thời gian duy nhất** (`tools/cues.py` → `voice/cues.json`): vị trí từng đoạn giọng, phụ đề, lịch ôn tập. Thời gian vẽ của bản tiếng Anh 44 giây được kéo giãn theo một bảng ánh xạ (`tmap`), nên không phải viết lại phần vẽ.
- **Font tiếng Việt:** Caveat không có chữ tiếng Việt có dấu, nên phần chữ Việt dùng **Patrick Hand** (OFL).
- **Lỗi bộ nhớ:** engine của repo gốc giữ một bộ đệm ảnh cho mỗi kích thước khung hình. Phim dài, zoom nhiều thì Chrome phình tới 4 GB và bị tắt. Mình sửa để chỉ giữ một bộ đệm (`tools/assemble.py`).
