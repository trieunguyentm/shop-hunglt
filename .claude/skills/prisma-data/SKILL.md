---
name: prisma-data
description: Quy ước mô hình dữ liệu, migration và truy vấn Prisma + PostgreSQL cho dự án. Dùng khi sửa schema.prisma, tạo migration, viết truy vấn, seed, hoặc thiết kế quan hệ bảng.
---

# Prisma + PostgreSQL — Data layer

## Vị trí
`backend/prisma/schema.prisma` (schema) · `prisma/seed.ts` (seed) · client dùng qua `src/config/prisma.ts` (singleton).

## Quy ước schema
1. **Model tiếng Anh, PascalCase**; field camelCase. Mỗi model có `@@map("ten_bang_snake_case")` và comment `///` ghi tên thực thể tiếng Việt tương ứng ERD (để viết báo cáo). Xem bảng ánh xạ trong `/CLAUDE.md`.
2. **Khoá chính:** `id String @id @default(cuid())`.
3. **Audit:** thêm `createdAt @default(now())` và `updatedAt @updatedAt` cho model nghiệp vụ.
4. **Tiền tệ:** `Decimal @db.Decimal(12,2)` — KHÔNG dùng Float.
5. **Enum** cho trạng thái/loại cố định (OrderStatus, PaymentMethod, RoleName...). Không lưu string tự do.
6. **Quan hệ:** đặt tên relation rõ khi 1 model có nhiều FK tới cùng model (vd `@relation("OrderHandledBy")`). Cân nhắc `onDelete: Cascade` cho chi tiết phụ thuộc (OrderItem, CartItem, ProductImage).
7. **Index:** thêm `@@index` cho cột hay lọc/sắp xếp (categoryId, status, customerId).
8. **Biến thể thời trang:** dùng `ProductVariant (size, color, stock)` với `@@unique([productId, size, color])`.

## Migration & seed
- Tạo migration: `npm run prisma:migrate` (đặt tên rõ: `add_order_module`).
- Sau khi sửa schema, luôn chạy `prisma generate` (script `prisma:generate`) để cập nhật type.
- Seed idempotent: dùng `upsert` để chạy lại nhiều lần không lỗi (xem `seed.ts`).
- Production: `prisma:deploy` (migrate deploy), không dùng `migrate dev`.

## Truy vấn (trong Service)
1. Chỉ `select`/`include` trường cần thiết — tránh over-fetch, KHÔNG trả `passwordHash`.
2. Danh sách: luôn phân trang (`skip`/`take`) + trả `meta`.
3. Tìm kiếm: `contains` + `mode: 'insensitive'`.
4. Nghiệp vụ đa bảng (đặt hàng, nhập kho, trừ tồn): bọc `prisma.$transaction([...])` để đảm bảo toàn vẹn.
5. Trừ/cộng tồn kho phải nằm trong transaction cùng tạo đơn/phiếu nhập.

## Sơ đồ dữ liệu (16 thực thể chính)
Role, Account, RefreshToken, Customer, Category, Supplier, Product, ProductImage, ProductVariant, Cart, CartItem, Promotion, Order, OrderItem, Payment, StockReceipt, StockReceiptItem, Review, ContactMessage.
→ Đây là nguồn để sinh ERD/class diagram cho báo cáo (có thể dùng `prisma-erd-generator` hoặc vẽ lại từ schema).

## Checklist khi đổi schema
- [ ] Có `@@map` + comment tiếng Việt?
- [ ] Decimal cho tiền, enum cho trạng thái?
- [ ] Index cho cột lọc?
- [ ] Đã `migrate` + `generate`?
- [ ] Seed vẫn chạy (idempotent)?
