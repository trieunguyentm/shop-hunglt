---
name: fashion-ui-design
description: Hệ thống thiết kế giao diện "MAISON Fresh" cho website thời trang trẻ trung, hiện đại. Dùng SKILL này MỖI KHI tạo/sửa UI, trang, component, layout, màu sắc, typography trong frontend — luôn tái sử dụng component ở src/components/ui thay vì tự viết lại.
---

# Design System — "MAISON Fresh"

Mục tiêu: giao diện **trẻ trung, hiện đại, không đại trà** (tinh thần streetwear/Gen Z: chữ đậm, tương phản mạnh, điểm nhấn lime + coral) nhưng vẫn gọn gàng, dễ dùng cho cả khu quản trị.

## 1. Nguyên tắc

1. **Tương phản rõ:** nền sáng `canvas`, chữ `ink` gần đen, nút chính màu `ink`. Điểm nhấn: `lime-400` (badge, highlight, sticker) và `brand` coral (giá, link, nhấn mạnh). Mỗi màn hình chỉ 1–2 điểm nhấn.
2. **Typography đậm:** một họ font **Montserrat** (giống hocthongminh.com), tiêu đề `font-extrabold` + `tracking-tight`. Không dùng serif.
3. **Bo tròn mềm:** card `rounded-3xl`, ô nhập `rounded-xl`, nút/chip `rounded-full`. Bóng nhẹ (`shadow-soft`, popover `shadow-pop`) — không đổ bóng đậm.
4. **Chuyển động có chủ đích:** `ease-silk`, Reveal khi cuộn (GSAP), hover phóng ảnh nhẹ. Tôn trọng `prefers-reduced-motion` (đã xử lý trong globals.css).
5. **Mọi trạng thái đều được thiết kế:** loading (Skeleton/Spinner), rỗng (EmptyState), lỗi (EmptyState tone="danger" + nút Thử lại), thành công (toast). Không để "Đang tải..." dạng chữ trơn.
6. **Không hardcode màu hex** trong component. Cần màu mới → thêm token vào `tailwind.config.ts`. Ngoại lệ duy nhất: recharts cần hex (khai báo hằng `C` mirror token trong Dashboard).

## 2. Tokens (`frontend/tailwind.config.ts`)

| Token | Giá trị | Dùng cho |
|---|---|---|
| `canvas` / `surface` / `muted` | #FAFAF7 / #FFF / #F2F2EE | nền trang / card, popover / nền phụ, skeleton |
| `ink` · `ink-2` · `ink-3` · `ink-4` | #111113 · #3F3F46 · #6B6B73 · #A1A1AA | chữ chính · phụ · meta (AA) · icon mờ |
| `line` · `line-strong` | #E7E7E2 · #D4D4CE | viền |
| `brand-500` · `brand-600` | #FF4D2E · #DB3A16 | coral trang trí · chữ/nền có chữ trắng (đạt AA 4.5) |
| `lime-400` | #D7FF3D | điểm nhấn — **luôn đi với chữ `ink`** |
| `success/warning/danger/info` (+`-soft`) | | trạng thái, badge |

**Cỡ chữ (px, theo hocthongminh.com):** `text-xs` 12 · `sm` 14 · `base` 16 · `lg` 18 · `xl` 20 · `2xl` 24 · `3xl` 30 · `4xl` 36 · `5xl` 48 · `6xl` 60 · `7xl` 80.
Lớp tiêu đề responsive: `.heading-display` (hero) · `.heading-1` (tiêu đề trang) · `.heading-2` (section) · `.heading-3`. Nhãn nhỏ: `.eyebrow`. Highlight lime: `.mark-lime`.
Layout: `.container-page` (max-w-7xl), `.page-top` (đệm đầu trang — header là sticky, không cần bù chiều cao).

## 3. Component dùng chung (`src/components/ui`) — BẮT BUỘC tái sử dụng

| Component | Ghi chú |
|---|---|
| `Button`, `ButtonLink`, `buttonClass()` | variant `primary · brand · secondary · outline · ghost · danger · lime`; size `sm · md · lg · icon · icon-sm`; prop `loading`, `leftIcon`, `rightIcon`, `block`. Mặc định `type="button"`. |
| `Input`, `Textarea`, `Field` | có `label`, `hint`, `error`, `leftIcon`, `rightSlot`. Lỗi → viền đỏ + `aria-invalid`. |
| `Select` | dropdown tùy biến thay `<select>`: portal (không bị cắt trong bảng), tự lật lên, bàn phím ↑↓ Enter Esc, tìm kiếm khi > 8 lựa chọn, hỗ trợ `required`, `pill` cho thanh lọc. |
| `Menu` | menu hành động (tài khoản, thao tác dòng bảng). |
| `Modal` | `variant="center"` hộp thoại · `variant="right"` ngăn kéo (form dài, chi tiết). Esc, khóa cuộn, giữ focus. |
| `useConfirm()` | xác nhận dạng Promise — **mọi thao tác xóa/khóa/hủy phải hỏi xác nhận** (`danger: true`). |
| `Skeleton`, `ProductGridSkeleton`, `TableRowsSkeleton`, `Spinner`, `LoadingBlock` | trạng thái tải. |
| `EmptyState` | rỗng/lỗi có icon + hành động. |
| `DataTable` + `Pagination` | bảng admin: skeleton, rỗng, click dòng, `hideOnMobile`, phân trang theo `meta`. |
| `Badge` | tone theo trạng thái — map sẵn trong `lib/orderStatus.ts` (`*_TONE`, `*_LABEL`). |
| `Checkbox`, `Switch`, `RadioCard`, `QuantityStepper`, `Segmented`, `Breadcrumb`, `Rating`, `Avatar`, `Card`, `PageHeader`, `DescriptionList` | trong `Input.tsx` / `misc.tsx`. |

Thông báo: `toast.success/error` từ `sonner` (đã style trong `AppToaster`). Hook: `useAccessToken`, `useDebounce`, `useAdminList` (danh sách admin có phân trang).

## 4. Layout đặc trưng

- **Storefront** (`app/(shop)`): thanh thông báo ink + header sticky (nav pill, ô tìm kiếm, avatar menu, nút giỏ có badge lime) + footer ink.
- **Hero:** chữ lớn bên trái + collage ảnh nghiêng, sticker lime; scene three.js làm nền trang trí (chỉ desktop).
- **Danh mục:** bento grid ảnh full, gradient tối, nút mũi tên tròn.
- **Marquee** lime nghiêng nhẹ giữa các section.
- **Khu quản trị** (`app/admin`): sidebar ink cố định (nhóm Bán hàng / Kho hàng / Hệ thống, lọc theo vai trò), mục active nền lime; mobile dùng drawer. Form dài mở trong `Modal variant="right"`.

## 5. Checklist trước khi coi 1 màn hình là "xong"

- [ ] Chỉ dùng token & component `ui/`, không hex lạ, không `<select>` native.
- [ ] Có đủ trạng thái loading / rỗng / lỗi / thành công.
- [ ] Thao tác phá hủy có `useConfirm`; nút gọi API có `loading`.
- [ ] Mobile 390px: không tràn ngang, bảng cuộn ngang được, chạm ≥ 40px.
- [ ] Focus bàn phím thấy rõ; ảnh có `alt` tiếng Việt; tương phản chữ đạt AA.
- [ ] Nhãn/thông báo tiếng Việt, khớp ràng buộc validate của backend (độ dài, định dạng).
