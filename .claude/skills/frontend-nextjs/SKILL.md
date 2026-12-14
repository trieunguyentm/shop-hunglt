---
name: frontend-nextjs
description: Quy ước phát triển Frontend Next.js (App Router) + TypeScript cho dự án. Dùng khi tạo trang, component, gọi API, quản lý state, routing trong thư mục frontend. Kết hợp với skill fashion-ui-design (giao diện) và motion-3d (animation).
---

# Frontend — Next.js App Router conventions

## Stack
Next.js 14 (App Router) · React 18 · TypeScript · TailwindCSS · GSAP · three.js (R3F) · Zustand (state) · next/font.

## Cấu trúc thư mục (`frontend/src`)
```
app/                # Route (App Router). Mỗi thư mục = 1 route.
  layout.tsx        # Layout gốc: font, Header, Footer
  page.tsx          # Trang chủ
  products/page.tsx # /products (Server Component, fetch API)
  login/page.tsx
components/
  ui/               # Primitive tái sử dụng (Button...)
  layout/           # Header, Footer
  home/             # Section trang chủ (Hero, Marquee, Story...)
  product/          # ProductCard...
  three/            # Scene three.js (FabricScene)
  animation/        # Reveal (GSAP wrapper)
lib/
  api.ts            # apiFetch + endpoint helpers — MỌI lời gọi API đi qua đây
  types.ts          # Kiểu phản chiếu response backend
  utils.ts          # cn(), formatVND()
```

## Quy tắc cốt lõi

1. **Server Component mặc định.** Chỉ thêm `'use client'` khi cần: state, effect, event handler, GSAP, three.js, hook.
2. **Fetch dữ liệu ở Server Component** qua helper trong `lib/api.ts`. KHÔNG gọi `fetch` rải rác trong component. Thêm endpoint mới → thêm hàm helper trong `api.ts`.
3. **Xử lý API lỗi mềm mại:** bọc `try/catch`, hiển thị fallback thân thiện (xem `FeaturedProducts.tsx`), tuyệt đối không để trắng trang.
4. **Kiểu dữ liệu:** mọi response map về interface trong `lib/types.ts`. Decimal từ backend là `string` → format bằng `formatVND`.
5. **Import alias `@/`** trỏ tới `src/`. Luôn dùng alias, không dùng `../../..`.
6. **Ảnh:** dùng `next/image` với `fill` + `sizes`; thêm hostname vào `next.config.mjs` nếu domain mới.
7. **className:** gộp bằng `cn()` (clsx + tailwind-merge). Không nối chuỗi thủ công.
8. **State client toàn cục** (giỏ hàng, auth): dùng Zustand store trong `lib/stores/` (tạo khi cần ở Phase tương ứng).

## Thêm 1 trang mới (quy trình)
1. Tạo `app/<route>/page.tsx`. Đặt `metadata`.
2. Nếu cần dữ liệu → thêm helper vào `lib/api.ts`, gọi trong Server Component.
3. Dựng UI bằng component có sẵn + token (xem skill `fashion-ui-design`).
4. Thêm animation cuộn bằng `<Reveal>` (skill `motion-3d`).
5. `npm run typecheck` và `npm run lint` phải sạch.

## Test (Phase sau)
- E2E/integration nhẹ bằng Playwright (tùy chọn) hoặc kiểm thử thủ công theo kịch bản trong PLAN.
- Luôn chạy `npm run build` trước khi coi 1 phase là hoàn thành — build phải pass.

## Lệnh
`npm run dev` (chạy) · `npm run build` · `npm run typecheck` · `npm run lint`.
Yêu cầu biến môi trường `NEXT_PUBLIC_API_URL` (xem `.env.example`).
