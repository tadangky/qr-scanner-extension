# Quét mã QR Offline

[English](README.md) | **Tiếng Việt**

Chrome Extension (Manifest V3) gọn nhẹ, đọc mã QR trong ảnh, trên trang web hoặc trong một vùng bạn tự chọn trên màn hình. **Chạy hoàn toàn offline**: không gọi mạng, không thu thập dữ liệu.

**Trình duyệt hỗ trợ:** Google Chrome và các trình duyệt nhân Chromium (Microsoft Edge, Brave, Cốc Cốc, Opera…).

---

## Tính năng chính

- **Kéo khung chọn vùng:** Nhấn <kbd>Alt+Shift+S</kbd>, trang tối đi, kéo một khung quanh mã QR. Đây là cách đọc tốt nhất với mã nhỏ hoặc trang nhiều chữ. Hỗ trợ chuột, cảm ứng và bút (trang không bị cuộn khi kéo, các nút bấm cao tối thiểu 44px); thoát bằng <kbd>Esc</kbd> hoặc nút **Huỷ**.
- **Quét ảnh của bạn:** Kéo thả ảnh, chọn file, hoặc dán ảnh từ clipboard bằng <kbd>Ctrl+V</kbd>.
- **Quét ảnh trên web bằng chuột phải:** Chọn **"Quét mã QR trong ảnh này"**. Khi offline không tải lại được ảnh, extension tự cắt đúng vùng ảnh đó trên màn hình để quét.
- **Quét cả màn hình tab:** Tìm mọi mã QR đang hiện trên trang.
- **Đọc nhiều mã cùng lúc:** Một ảnh có nhiều mã QR sẽ trả về đủ tất cả.
- **Giải mã nhiều lượt cho ảnh khó:** Tự thử thêm viền trắng, phóng to, tăng tương phản (ngưỡng Otsu) và thu nhỏ khử nhiễu khi lượt đầu không đọc được. Dùng bộ đọc `BarcodeDetector` có sẵn của Chrome nếu hệ điều hành hỗ trợ, nếu không thì dùng thư viện `jsQR` đóng gói kèm.
- **Nhận diện nội dung:** Liên kết, Wi‑Fi (hiện tên mạng và mật khẩu, có nút chép mật khẩu), mã thanh toán VietQR/EMVCo, email, số điện thoại, SMS, danh thiếp (vCard), văn bản.
- **Cảnh báo link nguy hiểm:** Báo trước khi mở link dùng `http://` không mã hoá, tên miền ký tự quốc tế có thể giả mạo (`xn--…`), link rút gọn (`bit.ly`, `tinyurl.com`, `t.co`…), hoặc link có ký tự `@` đánh lừa tên miền.
- **Chặn scheme nguy hiểm:** Không bao giờ mở link `javascript:`, `data:`, `file:`, `vbscript:`, `blob:`.
- **Link không tự mở:** Chỉ mở khi bạn bấm nút. Tên miền thật được in đậm để dễ nhận ra trang giả mạo.
- **Lịch sử quét:** Lưu 50 kết quả gần nhất ngay trên máy, bấm vào một dòng để sao chép.
- **Giao diện sáng/tối:** Bấm nút 🌓 / 🌙 / ☀️ trên đầu cửa sổ để chọn Tự động (theo hệ điều hành), Tối hoặc Sáng; lựa chọn được ghi nhớ.
- **Báo khi gặp trang bị chặn:** Hiện thông báo và dấu <kbd>!</kbd> trên biểu tượng khi bạn dùng trên trang `chrome://` hoặc Cửa hàng Chrome.

---

## Cài đặt

1. Tải file `qr-scanner-extension.zip` và **giải nén** ra một thư mục.
2. Mở Chrome, vào `chrome://extensions/` (Edge: `edge://extensions/`).
3. Bật **Developer mode** (Chế độ dành cho nhà phát triển) ở góc trên bên phải.
4. Bấm **Load unpacked** (Tải tiện ích đã giải nén) và chọn **thư mục chứa file `manifest.json`**.
5. Bấm biểu tượng mảnh ghép 🧩 trên thanh công cụ rồi **ghim** 📌 *Quét mã QR Offline*.

> **Lưu ý:**
> - Nút **Load unpacked** không nhận file `.zip`, bạn phải chọn thư mục đã giải nén.
> - Khi cập nhật bản mới: chép đè thư mục cũ rồi bấm nút tải lại ↻ trên thẻ extension.
> - Muốn quét trên file HTML mở từ máy (`file://`): vào **Chi tiết** của extension và bật **Cho phép truy cập URL tệp**.

---

## Cách dùng

| Thao tác | Phím tắt / Cách gọi | Mô tả |
| :--- | :--- | :--- |
| **Chọn vùng để quét** | <kbd>Alt+Shift+S</kbd>, nút trong popup, hoặc chuột phải → **Chọn vùng để quét QR…** | Trang tối đi; kéo khung quanh mã QR. Kết quả mở trong cửa sổ riêng. |
| **Mở cửa sổ quét** | <kbd>Alt+Shift+Q</kbd> hoặc bấm biểu tượng | Kéo thả, chọn file hoặc dán ảnh (<kbd>Ctrl+V</kbd>). |
| **Quét ảnh trên web** | Chuột phải vào ảnh → **Quét mã QR trong ảnh này** | Quét trực tiếp ảnh đó, không cần kéo khung. |
| **Quét cả màn hình** | Nút **Quét cả màn hình tab**, hoặc chuột phải → **Quét mã QR trên cả màn hình tab** | Tìm mọi mã QR đang hiện trên trang. |
| **Huỷ chọn vùng** | <kbd>Esc</kbd> hoặc nút **Huỷ** | Thoát khỏi chế độ kéo khung. Chạm nhầm (vùng quá nhỏ) thì được chọn lại. |
| **Đóng cửa sổ kết quả** | <kbd>Esc</kbd> | Đóng cửa sổ kết quả sau khi chọn vùng / chuột phải. |
| **Đổi giao diện** | Nút 🌓 / 🌙 / ☀️ ở góc trên | Chuyển giữa Tự động, Tối và Sáng. |
| **Xem lịch sử** | Mục **Lịch sử quét** trong popup | Bấm một dòng để sao chép; có nút xoá lịch sử. |

Đổi phím tắt tại `chrome://extensions/shortcuts`.

---

## Quyền truy cập và lý do

| Quyền | Dùng để |
| :--- | :--- |
| `activeTab` | Chụp màn hình tab hiện tại khi bạn yêu cầu quét. |
| `scripting` | Hiện khung chọn vùng trên trang và tìm vị trí ảnh được bấm chuột phải. |
| `contextMenus` | Thêm các mục quét QR vào menu chuột phải. |
| `storage` | Lưu lịch sử quét trên máy và chuyển ảnh sang cửa sổ kết quả. |
| `notifications` | Báo khi trang không cho phép quét. |
| `<all_urls>` (host) | Đọc lại ảnh gốc khi bạn chuột phải vào ảnh (kể cả ảnh từ tên miền khác), cho kết quả nét hơn ảnh chụp màn hình. Extension **không** đọc hay gửi nội dung trang đi đâu. |

---

## Hạn chế đã biết

- **Mã QR rất nhỏ lại bị mờ** (mỗi ô khoảng 2px và nhoè) có thể không đọc được. Hãy phóng to trang (<kbd>Ctrl</kbd> + <kbd>+</kbd>) rồi kéo khung lại.
- **Trang hệ thống** (`chrome://`, `edge://`) và **Cửa hàng Chrome** không cho extension chạy. Hãy chụp màn hình rồi dán vào popup bằng <kbd>Ctrl+V</kbd>.
- **Ảnh nằm trong iframe** mà không tải lại được khi offline: extension quét cả màn hình tab thay vì cắt đúng vùng ảnh.
- **`BarcodeDetector`** chỉ có sẵn trên macOS, ChromeOS và Android. Trên Windows/Linux, extension dùng `jsQR` (vẫn đọc được nhiều mã nhờ quét lặp).

---

## Quyền riêng tư

- **Không thu thập dữ liệu:** Không theo dõi, không thống kê, không gửi bất kỳ thông tin nào ra ngoài.
- **Không phụ thuộc mạng:** Toàn bộ việc giải mã diễn ra trong trình duyệt bằng thư viện đóng gói sẵn (`lib/jsQR.js`).
- **Dữ liệu nằm trên máy bạn:** Lịch sử quét lưu trong `chrome.storage.local`, xoá được bất cứ lúc nào. Ảnh chụp màn hình chỉ giữ tạm trong phiên làm việc và bị xoá ngay sau khi quét.

---

## Cấu trúc dự án

```text
├── manifest.json        Khai báo extension (MV3)
├── background.js        Service worker: menu chuột phải, phím tắt, chụp màn hình
├── snip.js              Lớp phủ kéo khung chọn vùng (chèn vào trang khi cần)
├── qr.js                Bộ giải mã nhiều lượt + phân loại nội dung + kiểm tra link
├── ui.js                Hiển thị kết quả và lịch sử
├── popup.html / .js     Cửa sổ khi bấm biểu tượng
├── result.html / .js    Cửa sổ kết quả cho chọn vùng / chuột phải
├── theme.js             Chọn giao diện sáng/tối/tự động
├── style.css            Giao diện (sáng/tối)
├── lib/jsQR.js          Thư viện giải mã QR (Apache-2.0)
└── icons/               Biểu tượng
```

---

## Phát triển

1. Sửa code trong thư mục dự án.
2. Vào `chrome://extensions/` và bấm nút tải lại ↻ trên thẻ extension.
3. Lỗi của service worker xem ở liên kết **service worker** trên thẻ extension; lỗi của popup thì chuột phải vào popup → **Kiểm tra**.

---

## Ghi công

- [**jsQR**](https://github.com/cozmo/jsQR) của Cosmo Wolfe, giấy phép Apache 2.0 (xem `lib/jsQR-LICENSE`).
- Ý tưởng kéo khung chọn vùng, các lượt giải mã tăng cường và cảnh báo link tham khảo từ [**QR Snip**](https://github.com/IsaacJoel06/qr-snip) của Isaac Joel Mithran, giấy phép MIT.

Chi tiết trong [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).

---

## Giấy phép

Phát hành theo [Giấy phép MIT](LICENSE).
