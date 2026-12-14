---
name: motion-3d
description: Quy ước animation GSAP và đồ hoạ 3D three.js (React Three Fiber) cho frontend. Dùng khi thêm hiệu ứng cuộn, intro timeline, parallax, hover động, hoặc scene 3D. Ưu tiên hiệu năng và sự tinh tế.
---

# Motion & 3D — GSAP + three.js

Triết lý: chuyển động **phục vụ nội dung**, tinh tế, mượt như lụa. Không loè loẹt, không gây say. Tôn trọng `prefers-reduced-motion`.

## GSAP

- Plugin chính: `ScrollTrigger` (hiệu ứng theo cuộn), timeline cho intro.
- Trong React **luôn dùng hook `useGSAP`** (`@gsap/react`) với `{ scope: ref }` để tự cleanup. KHÔNG gọi `gsap.*` trong `useEffect` thủ công.
- Component bao sẵn: `<Reveal>` (fade + trượt lên khi cuộn). Dùng cho hầu hết section:
  ```tsx
  <Reveal delay={0.1}><h2>...</h2></Reveal>
  ```
- Intro phức tạp (hero): tạo `gsap.timeline()` trong `useGSAP`, dùng `data-*` attribute làm selector (xem `Hero.tsx`), stagger các dòng chữ.
- Easing chuẩn: `power3.out` / `power4.out` (JS) hoặc `ease-silk` (CSS). Duration 0.7–1.2s.
- Hiệu ứng "chữ trượt lên": bọc dòng chữ trong `overflow-hidden`, animate `yPercent`.

### Quy tắc GSAP
1. Đăng ký plugin một lần ở đầu file client: `gsap.registerPlugin(ScrollTrigger, useGSAP)`.
2. Phần tử có animation vào → thêm class `.reveal-init` (opacity:0) để tránh nháy trước khi JS chạy.
3. Tôn trọng accessibility: bọc trong `gsap.matchMedia()` với `(prefers-reduced-motion: no-preference)` cho hiệu ứng mạnh.
4. Không animate `width/height/top/left` → ưu tiên `transform` & `opacity` (GPU).

## three.js (React Three Fiber)

- Dùng `@react-three/fiber` + `@react-three/drei` (helper: `Float`, `Environment`, `MeshDistortMaterial`...).
- **Luôn nạp scene bằng `dynamic(() => import(...), { ssr: false })`** — three.js cần `window`, không SSR. Có `loading` fallback.
- Scene mẫu: `FabricScene.tsx` — "Silk Orbit": các lớp hạt (points) phân bố trên mặt cầu (Fibonacci), xoay chậm + "thở" + parallax theo `state.pointer`. Animate trong `useFrame` bằng `delta` (độc lập FPS).
- **Đóng khung an toàn:** lùi camera đủ xa (vd z=9, fov 45) để vật thể + biên độ animation luôn nằm trong khung — tránh bị cắt ở mép canvas. Đừng để vật thể to gần bằng khung.
- Màu sắc 3D đồng bộ design token (coral `#FF4D2E`, lime `#D7FF3D`, ink `#111113`).

### Quy tắc hiệu năng 3D (quan trọng)
1. `dpr={[1, 2]}` — giới hạn pixel ratio, tránh quá tải retina.
2. Geometry/material tạo 1 lần; animate qua `useFrame`, không tạo object mỗi frame.
3. Mesh phức tạp đặt trong `<Suspense>`; cân nhắc tạm dừng render khi ngoài viewport.
4. Giữ poly thấp (icosahedron/sphere segment vừa phải). Mobile: cân nhắc giảm chất lượng.
5. Tránh đặt nhiều `<Canvas>` trên một trang.

## Checklist
- [ ] Animation có cleanup (useGSAP scope)?
- [ ] Không nháy nội dung trước khi animate (reveal-init)?
- [ ] Scene 3D dynamic + ssr:false + fallback?
- [ ] useFrame dùng delta, không cấp phát object mỗi frame?
- [ ] Đã cân nhắc prefers-reduced-motion?
