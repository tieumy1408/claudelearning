# Dinosaur Days: phim song ngữ học từ vựng về khủng long (Việt + Anh)

![Trang vẽ hoàn chỉnh: chú khủng long cổ dài, quả trứng, núi lửa, dấu chân, khúc xương](poster.jpg)

🎬 [`dino-vocab.mp4`](dino-vocab.mp4): 1 phút 27 giây, 1920×1080, 24 fps, −14 LUFS · 📝 [`subtitles_vi-en.srt`](subtitles_vi-en.srt)

Phim thứ hai theo cùng cách học với [phim quả táo](../vocab-vi-en/). Hình vẽ phức tạp hơn: một **chú khủng long cổ dài** do mình tự thiết kế, không phỏng theo nhân vật có bản quyền nào. Chú được vẽ từng phần: thân → chân → cổ và đầu → đuôi.

## Nội dung

**Phần chính (0:00–0:47):** cô giáo kể bằng tiếng Việt, mỗi từ khóa có giọng tiếng Anh đọc ngay sau câu.

1. "Who lived here, long ago?": vẽ mặt đất, cây cao, núi lửa.
2. Một **quả trứng** (*egg*) nứt ra (âm thanh vỏ trứng vỡ, nhạc lặng một nhịp).
3. Hiện ra **chú khủng long** (*dinosaur*) cổ dài.
4. **Cái cổ** (*neck*) dài để với lá trên cây cao: chú ngậm một cành lá.
5. **Cái đuôi** (*tail*) dài giúp giữ thăng bằng: vẽ một cái bập bênh màu cam.
6. Thời đó có nhiều **núi lửa** (*volcano*): tô dung nham, khói bay lên.
7. **Dấu chân** (*footprint*) to tới mức bé có thể ngồi vừa: vẽ một em bé ngồi trong dấu chân.
8. Ngày nay chỉ còn tìm thấy **xương** (*bone*) trong lòng đất.
9. Thu nhỏ ra toàn trang, viết tiêu đề *Dinosaur Days*.

**Phần ôn tập (0:47–1:27):** "Cùng nhắc lại từ mới nhé!". Với mỗi từ: tiếng Anh, rồi nghĩa tiếng Việt (chữ cam), rồi tiếng Anh lần nữa kèm gạch chân để bé đọc theo. Kết thúc bằng "Giỏi lắm!".

**7 từ:** egg (quả trứng) · dinosaur (khủng long) · neck (cái cổ) · tail (cái đuôi) · volcano (núi lửa) · footprint (dấu chân) · bone (khúc xương)

## Kiểm tra

- Whisper `medium`: 12/12 câu tiếng Việt, 7/7 nghĩa tiếng Việt, 9/9 câu và từ tiếng Anh đều nghe đúng khi kiểm tra từng đoạn giọng. Riêng chữ "nứt" bị Whisper nghe thành "nước"; đây là lỗi nhận dạng, giọng đọc vẫn đúng.
- `readcheck`: mọi chữ trên màn hình đủ thời gian để đọc.
- Không có khung hình đen; âm lượng −14 LUFS.

## Khác với phim quả táo

- **Vẽ hình ghép:** thân, cổ, đuôi và chân là các hình riêng. Khi vẽ cổ, nét viền thân ở chỗ nối được xóa (`OCC` chỉ trên lớp nét chì), và màu cổ cắt theo thân (`cuts`) để chỗ chồng màu không bị đậm hơn. Nhờ vậy cả con nhìn như một khối liền.
- **Không cần kéo giãn thời gian:** phần vẽ viết thẳng cho phim này, nên bảng `tmap` chỉ là ánh xạ đồng nhất.
- **Sửa cắt từ tiếng Anh:** "Footprint" có khoảng lặng sau "Okay." ngắn hơn các từ khác, nên `tools/words.py` dùng ngưỡng im lặng tính theo độ to của từng đoạn thay vì một con số cố định.
- **Font:** bổ sung chữ `ư` và `ơ` không dấu vào Patrick Hand (cần cho "xương").

## Màu tươi hơn (bản 2)

Bản đầu bị nhạt vì engine nhân màu tô với nền giấy màu kem. Bản 2 đổi như sau:

- **Bảng màu mới:** khủng long xanh lá tươi, bụng vàng, trứng chấm xanh dương và hồng, núi lửa nâu cam, dung nham đỏ cam.
- **Thêm cảnh:** bầu trời xanh nhạt, mặt trời vàng, lớp đất màu cát dưới mặt đất.
- **Tăng độ bão hòa** chỉ cho các mảng màu (`tools/assemble.py`). Nét chì và nền giấy giữ nguyên.
- **Giữ màu sạch trên nền trời:** ngay trước khi tô một hình, xóa màu trời ở đúng vùng sẽ tô (`OCC` chỉ trên lớp màu), để màu khủng long và quả trứng không bị pha xanh. Xóa sát thời điểm tô nên không lộ bóng hình trước khi vẽ.
- **Camera luôn nằm trong trang vẽ**, để không thấy mép bầu trời.

## Mã nguồn (thư mục `source/`)

Cấu trúc giống [phim quả táo](../vocab-vi-en/): `page.js` (hình vẽ, camera, phần ôn), `tools/cues.py` (dòng thời gian), `mix.py` (nhạc tổng hợp, tiếng trứng nứt, tiếng núi lửa), `build.sh` (một lệnh chạy cả quy trình). Đặt thư mục vào `films/dino-vocab/` của repo lemo-opuscar rồi chạy `sh films/dino-vocab/build.sh`.
