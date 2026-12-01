# ATHENS Studio · 399 TCN — Ứng dụng PWA Đối Thoại Socratic (Bản Hoàn Thiện 4 Giai Đoạn)

Ứng dụng web tiến bộ (PWA) hoạt động ngoại tuyến (Offline-first) giúp người học thực hành phương pháp chất vấn Socratic (**Elenchus 3/7 bước**), **Chế độ Đảo Vai**, **Bộ đánh giá tư duy 7 chiều định tính** theo cấu trúc lập luận, đối chiếu sử liệu minh bạch và theo dõi tiến bộ qua thời gian.

---

## 1. Cấu trúc module dự án

- `index.html` — Khung HTML ngữ nghĩa (~1.406 dòng), nạp trực tiếp các module tĩnh trong `src/` mà không cần bước build.
- `src/css/athens.css` — Toàn bộ stylesheet (Tailwind biên dịch tĩnh + 3 bảng màu cổ điển Acropolis / Terracotta / Olive).
- `src/data/sources_db.js` — Cơ sở dữ liệu 43 nguồn học thuật & sử liệu đối chiếu (`ATHENS_SOURCES_DB`), gồm 8 nhóm: Plato, Xenophon, Aristotle, nguồn cổ khác, 5 nghiên cứu học thuật hiện đại độc lập (SEP, Vlastos, Geach, Mill, M. L. King Jr.), Galileo (1633), Antigone và Đạo đức AI.
- `src/data/codex_db.js` — 40 mục Bách khoa học thuật (gồm Từ điển 8 ngụy biện cấu trúc) (gồm 4 mục Mùa 2) & nút truy vấn Elenchus kịch bản (`ATHENS_INITIAL_CODEX`, `ATHENS_ELENCHUS_NODES`).
- `src/data/socrates_acts.js` — Kịch bản 5 Hồi chính & 3 Hồi phụ (I·B, III·B, IV·B) (`ATHENS_SOCRATES_ACTS`).
- `src/data/reverse_scenarios.js` — 4 kịch bản Chế độ Đảo Vai (`ATHENS_REVERSE_SCENARIOS`).
- `src/data/cases_registry.js` — Hệ thống quản lý nhiều vụ án (`ATHENS_CASE_MANAGER`): Socrates (399 TCN), Galileo Galilei (1633), Antigone vs. Creon (Thebes), và Đạo đức AI & Trách nhiệm Giải trình.
- `src/data/micro_drills.js` — Ngân hàng 14 bài tập nhanh 2 phút (2 bài cho mỗi chiều trong 7 chiều tư duy), gắn kèm lịch ôn tập SRS.
- `src/data/scenarios_library.js` — Kho 10 tình huống tư duy đa lĩnh vực (Pháp luật & Dân chủ, Khoa học & Bằng chứng, Công nghệ & AI, Truyền thông & Xã hội), nạp 1 chạm vào Phòng Elenchus 7 bước.
- `src/engine/progress_timeline.js` — Hồ sơ tiến bộ theo thời gian (`ATHENS_PROGRESS_TIMELINE`), lưu tới 50 mốc đánh giá 7 chiều, vẽ biểu đồ Radar SVG và tính xu hướng tiến bộ giữa các phiên, gợi ý luyện tập thích ứng theo chiều yếu nhất & lịch ôn tập ngắt quãng (SRS).
- `src/engine/diagnostics.js` — Bộ đệm vòng ghi nhận lỗi chẩn đoán (50 mục), thay thế các khối `catch {}` nuốt lỗi im lặng.
- `src/engine/a11y_modal.js` — Quản lý khả năng truy cập bàn phím WAI-ARIA (Focus Trap cho modal & khôi phục tiêu điểm).
- `src/engine/thinking_card.js` — Xưởng xuất ảnh Thẻ Tư Duy Socratic (Canvas 2D PNG).
- `src/engine/pwa_engine.js` — Động cơ đăng ký Service Worker & lời nhắc cài đặt PWA.
- `src/engine/open_share.js` — Chia sẻ thử thách 1 chạm qua đường dẫn URL (`?case=` / `?scenario=`) không cần tài khoản.
- `scripts/check_links.mjs` & `.github/workflows/link-check.yml` — Kiểm tra tự động toàn bộ URL học thuật hằng tháng.
- `src/engine/cloud_backend.js` — Động cơ Supabase Auth (RBAC), Cloud Sync OCC & sao lưu JSON v2.
- `src/engine/multi_device_sync.js` — Định danh thiết bị, kiểm soát phiên bản nguyên tử (OCC), phát hiện xung đột theo `version`/`updated_at`, hủy/lập lịch Tự động đồng bộ (Auto-Sync) và gộp thông minh theo từng trường (Smart Field-Level Merge) khi 2 thiết bị xung đột.
- `src/app.js` — Động cơ chính (phân tích cấu trúc lập luận & ngụy biện cấu trúc, đánh giá phản ví dụ, Đảo Vai nhận diện ngữ cảnh, kiểm chứng AI đối chiếu nguồn độc lập, Thẻ Tư Duy PNG, Cloud Sync & JSON Backup `athens-backup-v2`).
- `sw.js` — Service Worker (`athens-399-pwa-v22`) lưu cache toàn bộ module trong `src/` + Google Fonts, hỗ trợ timeout điều hướng 5 giây, fallback offline 503 an toàn và chỉ dọn cache cùng tiền tố `athens-399-pwa-`.
- `supabase_schema.sql` — Schema PostgreSQL + chính sách **Row Level Security (RLS)** chuẩn cho `profiles` và `user_progress`, kèm hàm RPC nguyên tử `upsert_user_progress_atomic` (OCC + `FOR UPDATE` + chống xung đột ghi lần đầu).
- `tests/core.test.mjs` — Bộ kiểm thử tự động độc lập cho toàn bộ chức năng lõi (chạy bằng `node tests/core.test.mjs`, không cần `npm install`).
- `.github/workflows/ci.yml` — Quy trình GitHub Actions CI kiểm tra cú pháp JS, tính toàn vẹn `manifest.webmanifest` và chạy toàn bộ bộ kiểm thử tự động.
- `.nojekyll`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png` — Cấu hình triển khai GitHub Pages & cài đặt PWA.

---

## 2. Hướng dẫn triển khai lên GitHub Pages

1. Đẩy toàn bộ các tệp và thư mục (`index.html`, `sw.js`, `manifest.webmanifest`, `icon-*.png`, `.nojekyll`, `.github/`, `src/`, `tests/`, `supabase_schema.sql`, `README.md`) lên nhánh `main` của repository GitHub.
2. Vào **Settings → Pages → Build and deployment**: chọn **Deploy from a branch** → nhánh `main` / `/ (root)` → **Save**.
3. Truy cập `https://<ten-tai-khoan>.github.io/<ten-repo>/`. Toàn bộ module trong `src/` dùng đường dẫn tương đối `./src/...` nên hoạt động ổn định dưới mọi subpath.
4. *(Khuyến nghị)* Cập nhật URL tuyệt đối trong thẻ `og:image` và `twitter:image` của `index.html` (trỏ tới `https://<ten-tai-khoan>.github.io/<ten-repo>/og-card.png`) để ảnh xem trước hiển thị đẹp khi chia sẻ lên mạng xã hội.

---

## 3. Hướng dẫn cấu hình Supabase Cloud & Đồng bộ đa thiết bị (Tùy chọn)

1. Mở **SQL Editor** trong dự án Supabase, chạy toàn bộ tệp `supabase_schema.sql` để tạo bảng, bật RLS và cài đặt hàm RPC nguyên tử.
2. Trong ứng dụng, mở **🔐 Cloud**, nhập **Supabase Project URL** và **Supabase Anon Public Key**, lưu cấu hình, bấm **🩺 Kiểm tra kết nối** và đăng nhập.
3. Đặt **Tên thiết bị** (ví dụ `Laptop cá nhân`, `iPhone`) và bật **Tự động đồng bộ** nếu muốn hệ thống tự đẩy tiến trình khi có thay đổi. Nếu một thiết bị khác vừa đẩy bản mới hơn lên Cloud, hệ thống sẽ cảnh báo xung đột trước khi ghi đè.
4. Nếu không dùng Cloud, bạn luôn có thể dùng **💾 Xuất / Nhập bản sao lưu JSON (Offline)** ngay trong cửa sổ **🔐 Cloud**.

---

## 4. Chạy bộ kiểm thử tự động

Yêu cầu **Node.js ≥ 18**:

```bash
node tests/core.test.mjs
```

---

## 5. Giấy phép & Đóng góp cộng đồng

- Mã nguồn phát hành theo **MIT License**, học liệu trong `src/data/` phát hành theo **CC BY-SA 4.0** (xem tệp `LICENSE`).
- Xem `CONTRIBUTING.md` để bổ sung tình huống phản biện, nguồn sử liệu hoặc vụ án mới.
