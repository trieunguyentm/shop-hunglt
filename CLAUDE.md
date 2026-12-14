# CLAUDE.md — Hệ thống quản lý bán hàng thời trang (MAISON)

Tài liệu định hướng cho Claude Code & lập trình viên khi làm việc trong repo này.
Đồ án Thực tập doanh nghiệp — Lại Tiến Hùng (2121051192).

---

## 1. Tổng quan dự án

Website **bán hàng thời trang** kèm **hệ thống quản lý** (admin/nhân viên), gồm 2 phần tách biệt:

- **Frontend** (`frontend`): website bán hàng cho khách + trang quản trị. Next.js 14 (App Router), TypeScript, TailwindCSS, three.js (React Three Fiber), GSAP.
- **Backend** (`backend`): REST API. Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Zod validation. Xác thực: **Keycloak (OIDC)** — backend là resource server verify token qua JWKS.
- **Identity Provider**: **Keycloak** (realm `fashion-shop`) chạy qua `docker-compose.yml`. FE dùng Auth.js (NextAuth v5) với Keycloak provider. Xem `docs/plan/01_auth_account.md` (tài liệu kế hoạch nằm ngoài repo).

Mục tiêu kép: (1) sản phẩm chạy thật, (2) tài liệu/đồ án rõ ràng (báo cáo + diagrams sinh lại theo code).

### Đối tượng người dùng (actor)
| Actor | Vai trò | Quyền chính |
|---|---|---|
| **Khách hàng** (CUSTOMER) | Người mua | Duyệt sản phẩm, giỏ hàng, đặt hàng, thanh toán, đánh giá, đăng ký/đăng nhập |
| **Nhân viên** (STAFF) | Vận hành | Quản lý sản phẩm, đơn hàng, khách hàng, nhập kho, xem thống kê |
| **Admin** (ADMIN) | Quản trị | Toàn quyền STAFF + quản lý tài khoản, phân quyền, khuyến mãi, nhà cung cấp |

---

## 2. Tech stack & lệnh nhanh

| Lớp | Công nghệ |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript, TailwindCSS, GSAP, three.js (@react-three/fiber + drei), Zustand, Auth.js (NextAuth v5) |
| Backend | Node.js, Express 4, TypeScript, Prisma, PostgreSQL, Zod, jose (verify JWKS), Vitest |
| Auth/IdP | **Keycloak** (OIDC, realm `fashion-shop`, roles ADMIN/STAFF/CUSTOMER) |
| Hạ tầng dev | Docker Compose (PostgreSQL + Keycloak) |
| Tooling | ESLint, Prettier, tsx, Vitest |

```bash
# Cách nhanh nhất: 1 lệnh dựng toàn bộ bằng Docker (tự tạo .env) — xem README.md
./run.sh                       # Windows: run.bat · cổng 3000 bận: APP_PORT=3001 ./run.sh

# Hoặc chạy thủ công — Hạ tầng (PostgreSQL + Keycloak)
docker compose up -d                      # Keycloak console: http://localhost:8080 (admin/admin)

# Backend
cd backend && npm install
npm run prisma:migrate                    # tạo bảng
npm run db:seed                           # dữ liệu mẫu (sản phẩm, danh mục...)
npm run dev                               # http://localhost:4000/api

# Frontend
cd ../frontend && npm install
npm run dev                               # http://localhost:3000
```
Tài khoản Keycloak seed sẵn: `admin/Admin@123` (ADMIN), `nhanvien/Staff@123` (STAFF), `khach/Khach@123` (CUSTOMER).
Chi tiết: xem `README.md`.

---

## 3. Cấu trúc thư mục (mức cao)

```
shop-hunglt/                  # (repo này)
├── CLAUDE.md                 # (file này) định hướng dự án cho Claude Code
├── .claude/skills/           # bộ kỹ năng định hướng Claude (xem mục 6)
├── README.md                 # hướng dẫn chạy chi tiết
├── run.sh · run.bat · run.ps1 # dựng toàn bộ hệ thống bằng 1 lệnh (Docker)
├── docker-compose.yml        # frontend · backend · PostgreSQL · Keycloak
├── infra/keycloak/           # realm fashion-shop + theme đăng nhập "maison"
├── backend/                  # API (Express + Prisma) — xem skill backend-api
└── frontend/                 # Web (Next.js) — xem skill frontend-nextjs
```

> Tài liệu kế hoạch (`docs/PLAN.md`, `docs/plan/`), báo cáo đồ án và biểu đồ nằm ở thư mục cha, ngoài repo. Code là nguồn chân lý; báo cáo & diagram được sinh lại theo code.

---

## 4. Mô hình dữ liệu & BẢNG ÁNH XẠ THỰC THỂ (VN ↔ code)

Schema: `backend/prisma/schema.prisma`. Model dùng tiếng Anh để code sạch; bảng dưới ánh xạ sang tên tiếng Việt trong ERD/báo cáo.

| Tên tiếng Việt (ERD) | Model (Prisma) | Bảng DB | Ghi chú |
|---|---|---|---|
| Phân quyền | `Role` | roles | enum ADMIN/STAFF/CUSTOMER |
| Tài khoản | `Account` | accounts | mirror user Keycloak (`keycloakId`=sub), gắn 1 Role |
| (token đăng nhập) | `RefreshToken` | refresh_tokens | *deprecate ở Phase 1 — Keycloak/Auth.js quản lý token* |
| Khách hàng | `Customer` | customers | 1-1 với Account (CUSTOMER) |
| Loại sản phẩm | `Category` | categories | tự tham chiếu cha-con |
| Nhà cung cấp | `Supplier` | suppliers | |
| Sản phẩm | `Product` | products | |
| (ảnh sản phẩm) | `ProductImage` | product_images | nhiều ảnh / sản phẩm |
| (biến thể) | `ProductVariant` | product_variants | Size × Màu × tồn kho |
| Giỏ hàng | `Cart` | carts | 1-1 với Customer |
| (chi tiết giỏ) | `CartItem` | cart_items | |
| Khuyến mãi | `Promotion` | promotions | mã giảm giá |
| Đơn hàng | `Order` | orders | |
| Chi tiết đơn hàng | `OrderItem` | order_items | snapshot giá |
| Thanh toán | `Payment` | payments | 1-1 với Order |
| Phiếu nhập kho | `StockReceipt` | stock_receipts | |
| Chi tiết phiếu nhập | `StockReceiptItem` | stock_receipt_items | |
| Đánh giá | `Review` | reviews | |
| Liên hệ | `ContactMessage` | contact_messages | |

Quan hệ chính: Account 1-1 Customer; Customer 1-n Order; Order 1-n OrderItem; Order 1-1 Payment; Product n-1 Category & Supplier; Product 1-n Variant/Image; Category tự tham chiếu; StockReceipt 1-n StockReceiptItem.

---

## 5. Ánh xạ Use Case → Module → Endpoint (định hướng triển khai)

| UC | Use case | Module BE | Trang FE |
|---|---|---|---|
| UC1 | Đăng nhập | auth | /login |
| UC13 | Đăng ký | auth | /register |
| UC2 | Quản lý sản phẩm | product | /admin/products + /products |
| UC3 | Quản lý loại SP | category | /admin/categories |
| UC4 | Quản lý nhà cung cấp | supplier | /admin/suppliers |
| UC5 | Quản lý đơn hàng | order | /admin/orders |
| UC6 | Quản lý khách hàng | customer | /admin/customers |
| UC7 | Quản lý tài khoản | account | /admin/accounts |
| UC8 | Quản lý khuyến mãi | promotion | /admin/promotions |
| UC9 | Thống kê - báo cáo | stats | /admin (dashboard) |
| UC10 | Mua hàng | product/order | /products, /products/[slug] |
| UC11 | Giỏ hàng | cart | /cart |
| UC12 | Thanh toán | order/payment | /checkout |
| UC14 | Đánh giá sản phẩm | review | trang chi tiết SP |
| (kho) | Nhập kho | stock | /admin/stock |

Trạng thái hiện tại: **toàn bộ** use case trên đã hoàn thành, kiểm thử E2E 3 vai trò và triển khai thật tại https://hunglt.wigin.tech.

---

## 6. Bộ SKILL định hướng (`.claude/skills/`)

Claude TỰ ĐỘNG đọc skill phù hợp theo ngữ cảnh. Khi làm việc, hãy tuân thủ:

| Skill | Khi nào dùng |
|---|---|
| `fashion-ui-design` | Mọi việc về UI/giao diện — design system "MAISON Fresh" + component dùng chung `src/components/ui` |
| `frontend-nextjs` | Tạo trang/component, gọi API, state ở `frontend` |
| `backend-api` | Tạo module/controller/service/route ở `backend` |
| `motion-3d` | Hiệu ứng GSAP & scene three.js |
| `prisma-data` | Sửa schema, migration, truy vấn dữ liệu |

---

## 7. Quy ước chung (cross-cutting)

1. **Ngôn ngữ:** code & tên biến tiếng Anh; comment, nội dung UI, thông báo lỗi tiếng Việt.
2. **TypeScript strict** ở cả 2 phía. `npm run typecheck` phải sạch trước khi xong 1 việc.
3. **API contract thống nhất:** `{ success, data, meta? }` / `{ success, error }`. FE chỉ gọi API qua `lib/api.ts`.
4. **Bảo mật:** xác thực qua **Keycloak** (không tự lưu/hash mật khẩu nghiệp vụ); backend verify access token qua JWKS; validate input (Zod); phân quyền route theo realm roles (`authorize`); không lộ trường nhạy cảm.
5. **Git/commit:** commit nhỏ theo module, message tiếng Việt dạng `feat(...)`/`fix(...)`.
6. **Định nghĩa "Done" cho mỗi việc:** code + typecheck pass + test (nếu có) + cập nhật `docs/PLAN.md` (ngoài repo).
7. **Không phá vỡ kiến trúc phân tầng** (BE) và ranh giới Server/Client Component (FE).

---

## 8. Tài liệu liên quan
- `docs/PLAN.md` — kế hoạch tổng thể, tiến độ, theo dõi phase.
- `docs/plan/0X_*.md` — chi tiết từng phase (mục tiêu, luồng code, file đụng tới, test, deliverable báo cáo).
- `README.md` — hướng dẫn cài đặt & chạy.
