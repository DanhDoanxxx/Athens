# Đóng góp cho ATHENS Studio · 399 TCN

Cảm ơn bạn đã quan tâm đến việc xây dựng học liệu mở miễn phí cho cộng đồng!

## 1. Các cách đóng góp dễ bắt đầu

- **Thêm tình huống phản biện mới:** chỉnh sửa `src/data/scenarios_library.js`, gắn tối thiểu 1 nguồn tham chiếu có trong `src/data/sources_db.js`.
- **Bổ sung nguồn học thuật / sử liệu:** thêm mục mới vào `src/data/sources_db.js` (ghi rõ `author`, `work`, `dateApprox`, `timeGap`, `sourceType` và URL học thuật mở).
- **Mở rộng vụ án mới:** thêm cấu trúc vụ án vào `src/data/cases_registry.js` kèm đủ 3 vòng tương tác và tổng kết hành trình.
- **Cải thiện bộ phân tích lập luận tiếng Việt:** bổ sung mẫu kiểm thử thực tế vào `tests/core.test.mjs` khi đề xuất chỉnh sửa quy tắc trong `src/app.js`.

## 2. Kiểm tra trước khi tạo Pull Request

Yêu cầu Node.js ≥ 18 (không cần `npm install`):

```bash
# 1. Kiểm tra cú pháp toàn bộ tệp JS
for f in sw.js src/app.js src/data/*.js src/engine/*.js tests/*.mjs; do node --check "$f"; done

# 2. Chạy toàn bộ bộ kiểm thử tự động
node tests/core.test.mjs

# 3. Kiểm tra danh sách URL học thuật (chạy thử offline)
node scripts/check_links.mjs --dry-run
```

## 3. Nguyên tắc học thuật

- Luôn tách biệt sự kiện sử liệu (`[FACT]`), diễn giải học thuật và suy đoán kịch bản.
- Không thêm thư viện CDN ngoài hoặc mã theo dõi người dùng (giữ vững cam kết Offline-first & Privacy-first).
