---
name: backend-api
description: Quy ước phát triển Backend Express + TypeScript theo kiến trúc phân tầng (layered) cho dự án. Dùng khi tạo/sửa API, module, controller, service, route, middleware, validation trong thư mục backend.
---

# Backend — Express + TypeScript layered architecture

## Stack
Express 4 · TypeScript · Prisma (PostgreSQL) · Zod (validate) · JWT + bcrypt (auth) · Vitest (test).

## Kiến trúc phân tầng (bắt buộc)
```
Request → Route → [validate(zod)] → [authenticate/authorize] → Controller → Service → Prisma → DB
                                                                    ↓
                                                            Response chuẩn (apiResponse)
```
- **Route** (`*.routes.ts`): khai báo path, gắn middleware. Không chứa logic.
- **Schema** (`*.schema.ts`): Zod schema cho body/query/params + type suy ra.
- **Controller** (`*.controller.ts`): nhận req, gọi service, trả `sendSuccess`. Bọc bằng `asyncHandler`. KHÔNG truy cập Prisma trực tiếp.
- **Service** (`*.service.ts`): toàn bộ nghiệp vụ + truy vấn Prisma. Ném `AppError` khi lỗi nghiệp vụ. Trả về DTO (không lộ trường nhạy cảm như `passwordHash`).

## Cấu trúc (`backend/src`)
```
config/      env.ts (đọc & validate env), prisma.ts (singleton client)
middlewares/ error.middleware.ts, auth.middleware.ts, validate.middleware.ts
utils/       AppError.ts, apiResponse.ts, asyncHandler.ts, jwt.ts, password.ts
modules/     <feature>/ { *.routes, *.schema, *.controller, *.service, *.test }
routes/      index.ts (gom tất cả module dưới /api)
app.ts       cấu hình app (helmet, cors, rate-limit, routes, error handler)
server.ts    bootstrap + graceful shutdown
```

## Định dạng response (THỐNG NHẤT toàn API)
Thành công: `{ "success": true, "data": ..., "meta?": {page,pageSize,total,totalPages} }`
Lỗi: `{ "success": false, "error": { "message": "...", "details?": ... } }`
Luôn dùng `sendSuccess` / để error middleware xử lý lỗi. KHÔNG `res.json` thủ công kiểu khác.

## Thêm 1 module mới (quy trình chuẩn — lặp lại cho mỗi UC)
1. Tạo thư mục `modules/<feature>/`.
2. `*.schema.ts`: định nghĩa Zod cho từng endpoint.
3. `*.service.ts`: nghiệp vụ + Prisma, ném `AppError.*` khi cần.
4. `*.controller.ts`: `asyncHandler` + gọi service + `sendSuccess`.
5. `*.routes.ts`: gắn `validate(schema)`, `authenticate`, `authorize('ADMIN'...)`.
6. Đăng ký vào `routes/index.ts`: `router.use('/<feature>', <feature>Routes)`.
7. `*.service.test.ts`: ít nhất test happy-path + 1 case lỗi.
8. `npm run typecheck` + `npm run test` phải pass.

## Quy tắc bảo mật & chất lượng
- **Xác thực = Keycloak (OIDC).** Backend là *resource server*: `authenticate` verify access token qua JWKS (`jose` + `createRemoteJWKSet`), không tự lưu/hash mật khẩu. Đồng bộ user về `Account` theo `keycloakId` (sub). Chi tiết: `docs/plan/01_auth_account.md` + skill `prisma-data`.
- Route ghi/xoá/quản trị: bắt buộc `authenticate` + `authorize` theo **realm role** (ADMIN/STAFF) lấy từ `realm_access.roles` trong token.
- Validate MỌI input bằng Zod trước controller.
- Giao dịch nhiều bảng (tạo đơn, nhập kho): dùng `prisma.$transaction`.
- Tiền tệ: kiểu `Decimal`. Tính toán dùng số nguyên VND, tránh sai số float.
- Lỗi nghiệp vụ → `AppError`; lỗi không lường → để error middleware trả 500.

## Lệnh
`npm run dev` · `npm run build && npm start` · `npm run typecheck` · `npm run test`
Prisma: `npm run prisma:migrate` · `npm run db:seed` · `npm run prisma:studio`.
