-- Đồng bộ dữ liệu: sản phẩm có biến thể thì tồn tổng (products.stock) = tổng tồn các biến thể.
-- Trước đây seed đặt tồn tổng 100 trong khi 12 biến thể × 10 = 120, và một số luồng
-- (nhập kho / hoàn kho) chỉ cộng một phía → danh sách và form sửa sản phẩm lệch số.
UPDATE "products" AS p
SET "stock" = v.total
FROM (
  SELECT "productId", COALESCE(SUM("stock"), 0)::int AS total
  FROM "product_variants"
  GROUP BY "productId"
) AS v
WHERE p."id" = v."productId" AND p."stock" <> v.total;
