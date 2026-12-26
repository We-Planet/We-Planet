# We Planet!

Game khám phá vũ trụ 3D bằng tiếng Việt, chạy ngay trên trình duyệt điện thoại và máy tính.

**Chơi ngay: <https://we-planet.github.io/We-Planet/>**

![Căn cứ trên hành tinh mới](thumb.jpg)

- Đáp xuống 36 hành tinh và mặt trăng, đào vật liệu, dựng căn cứ, trồng trọt, sản xuất, mời dân cư tới ở.
- Bơi, lặn, ngắm rạn và các loài cá, dựng công trình dưới nước trên những thế giới có biển.
- Vào bên trong Trạm Vũ trụ Quốc tế, bay lơ lửng qua chín khoang và vòm kính Cupola, xem 12 thí nghiệm và nếp sống trên trạm.
- Nhặt rác trên mọi hành tinh, bỏ đúng ngăn, rồi vào khu tái chế điều khiển cẩu gắp, phân loại trên băng chuyền, ép kiện, nấu thủy tinh, in 3D và ủ phân.
- Vào xưởng năng lượng, mỗi thế giới một nguồn riêng: phân hạch, địa nhiệt, thủy triều, gió, nhiệt mặt trời hoặc mêtan; khởi động tua bin, thử hồ quang, thay ô pin và giữ lưới điện ở 50 Hz.
- Tự thiết kế tối đa ba hành tinh riêng: đất, nước, bầu trời, cây, thú, trọng lực, kỳ quan. Chép mã thiết kế gửi cho bạn bè.
- Chơi cùng người thật: gặp nhau trên cùng hành tinh, trò chuyện, kết bạn, nhắn tin, tặng quà, đua vòng sáng, nhặt sao, ghé hành tinh của nhau và đóng dấu lưu bút.
- Bến Chung là một thế giới dùng chung cho mọi người chơi. Cùng góp vật liệu để trạm trung chuyển, trạm phát sóng, trạm viễn thông và xưởng công nghệ chế tạo lên bậc; rủ nhau lên tàu, phát lời và nhạc, dán lời nhắn, phóng vệ tinh, lắp ráp chung. Mỗi người dựng được 24 công trình cho người khác ghé xem.

## Chơi một mình

Game là trang tĩnh, không cần bước dựng nào:

```sh
python3 -m http.server 8000
```

Rồi mở <http://localhost:8000>. Muốn đưa lên GitHub Pages: vào **Settings → Pages**, chọn nhánh `main`, thư mục `/ (root)`. Bản này lưu tiến trình trên trình duyệt và không có phần chơi chung.

## Chơi cùng bạn bè

Phần chơi chung cần một máy chủ nhỏ (Node 18 trở lên):

```sh
cd server
npm install
npm start
```

Mở <http://localhost:8080>. Người khác vào cùng địa chỉ sẽ thấy nhau. Khi đặt trên mạng, hãy chạy sau HTTPS vì trình duyệt chỉ cho khóa tin nhắn trên trang HTTPS hoặc `localhost`.

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `PORT` | `8080` | Cổng |
| `DATA` | `server/data` | Nơi lưu thẻ người chơi, phần góp ở Bến Chung, tin nhắn đã khóa và bản lưu |
| `ORIGIN` | cùng tên miền | Các tên miền được phép nối vào, cách nhau bằng dấu phẩy |
| `TRUST_PROXY` | trống | Đặt `1` khi chạy sau proxy, để bỏ giới hạn số kết nối trên mỗi địa chỉ IP |

Mỗi trình duyệt giữ một mã bí mật thay cho tài khoản. Xóa dữ liệu trang là mất mã đó. Máy chủ hợp cho một nhóm bạn; nếu mở cho đông người thì cần thêm đăng nhập và người kiểm duyệt.

Nội dung tin nhắn được khóa trên máy người gửi (ECDH P-256, AES-GCM) nên kho dữ liệu chỉ có bản mã. Mã công khai do máy chủ chuyển giúp, vì vậy hãy chọn máy chủ bạn tin.

Kiểm máy chủ: `cd server && npm test`.

## Cấu trúc

Các tệp `.js` nạp theo thứ tự trong `index.html` và dùng chung một phạm vi, không có bước đóng gói.

| Tệp | Nội dung |
| --- | --- |
| `data.js`, `story.js` | Hành tinh, nhiệm vụ, lời kể |
| `core.js`, `shaders.js`, `world.js`, `surface.js`, `nature.js` | Không gian, bề mặt, cây cỏ, thời tiết |
| `models.js`, `mdl.js`, `more.js`, `decor.js`, `mdl/`, `tex/` | Mô hình và ảnh |
| `life.js`, `moti.js`, `mocap.js`, `acts.js`, `fauna.js` | Dáng đi, cử chỉ ghi từ người thật, động tác tay chân, sinh vật |
| `people.js`, `man.js` | Con người, nét mặt, bàn tay |
| `solid.js` | Hình khối thật của công trình để không đi xuyên |
| `dive.js`, `sea.js`, `deep.js`, `aqua.js` | Bơi lặn, cá và rạn, ba tầng nước theo độ sâu, công trình dưới nước |
| `mates.js` | Robot phụ việc và người sao sống cùng dân cư, trạm robot, nhà người sao |
| `fill.js` | Địa hình riêng ở xa chỗ đáp, trạm quan trắc cũ, các khu trên trạm nổi, đồ treo tường và đèn trong nhà; tự nhường chỗ cho công trình |
| `tools/` | Mã Blender dựng dáng người và chuyển động |
| `town.js` | Nhịp sống khu dân cư, trung tâm nghiên cứu, công trình chung |
| `tech.js` | Trạm thí nghiệm, trạm năng lượng, xưởng công nghiệp, trạm nổi trên hành tinh khí, tàu dò khí quyển |
| `orbit.js` | Bên trong Trạm Vũ trụ Quốc tế |
| `waste.js` | Rác, thùng phân loại, robot gom rác, khu tái chế và xưởng năng lượng nhìn từ ngoài |
| `hall.js` | Bên trong khu tái chế và xưởng năng lượng, 13 trạm thao tác |
| `bay.js`, `port.js` | Bến Chung: điểm góp và dữ liệu chung, bốn trạm, lắp ráp, chuyến tàu chung |
| `base.js`, `civ*.js`, `home.js`, `room.js`, `use.js` | Căn cứ, sản xuất, văn hóa, nhà ở, đồ dùng |
| `play.js`, `flight.js`, `mission.js`, `mini.js`, `quest.js` | Điều khiển, bay, nhiệm vụ, hành trình |
| `make.js`, `wonder.js` | Tự thiết kế hành tinh, kỳ quan |
| `net.js`, `social.js` | Gặp nhau, kết bạn, nhắn tin |
| `look.js` | Pha màu từng thế giới, đèn theo máy quay, sỏi quanh chân, nền ngoài phòng |
| `ware.js` | Hình 3D của vật phẩm, đồ chơi, nội thất, sân chơi, mũ và màu áo |
| `fun.js`, `park.js` | Đường đua, nhặt sao, cử chỉ, lưu bút, sân khấu, sự kiện |
| `save.js`, `vault.js` | Lưu, đồng bộ, khôi phục |

## Nguồn và giấy phép

Mô hình, ảnh và số liệu của bên thứ ba ghi ở [CREDITS.md](CREDITS.md), giữ giấy phép riêng của từng nguồn. Mã nguồn của game chưa chọn giấy phép.
