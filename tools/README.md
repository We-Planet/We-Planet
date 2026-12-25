# Dựng dáng người và chuyển động bằng Blender

Không cần các tệp này để chơi. Chúng tạo ra `mdl/man.json` và `mdl/moc.json`.

Cần Python 3.11 với `bpy` 4.5, `numpy`, `scipy`. Chạy trong thư mục `tools/`.

| Bước | Tệp | Việc |
| --- | --- | --- |
| 1 | `dump.js` | Lấy hình khối nhân vật cũ từ trò chơi, lưu thành `../raw/dump.json` |
| 2 | `fig1.py` | Áo, quần: hợp khối, vuốt vai, nách, gấu áo, chia trọng số khớp |
| 3 | `fig2.py` | Đầu, cổ, miệng, bàn tay. Bàn tay cần dữ liệu MakeHuman (CC0), đặt đường dẫn ở biến `MH_DATA` |
| 4 | `fig4.py` | Tóc, mí mắt, đóng gói thành `mdl/man.json` |
| 5 | `m3.py` | Chuyển đoạn ghi chuyển động CMU (tệp BVH trong `../moc/`) sang khung xương của trò chơi, ra `moc0.json` |
| 6 | `m4.py` | Bớt cúi gập, giữ tay ngoài đầu và thân, ghi `mdl/moc.json` |
