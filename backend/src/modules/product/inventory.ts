import type { Prisma } from '@prisma/client';
import { AppError } from '../../utils/AppError';

/**
 * Nguồn chân lý về tồn kho.
 * - Sản phẩm CÓ biến thể: tồn thật nằm ở từng ProductVariant; Product.stock chỉ là
 *   tổng cộng (cache để hiển thị/lọc) và luôn được tính lại bằng syncProductStock.
 * - Sản phẩm KHÔNG có biến thể: Product.stock là tồn thật.
 * Mọi thay đổi tồn (bán, hủy/trả, nhập kho, sửa sản phẩm) phải đi qua module này
 * để hai con số không bao giờ lệch nhau.
 */

type Tx = Prisma.TransactionClient;

interface StockLine {
  productId: string;
  productName?: string;
  size?: string | null;
  color?: string | null;
}

/** Tính lại Product.stock = tổng tồn các biến thể (nếu sản phẩm có biến thể). */
export async function syncProductStock(tx: Tx, productId: string) {
  const agg = await tx.productVariant.aggregate({
    where: { productId },
    _sum: { stock: true },
    _count: { _all: true },
  });
  if (agg._count._all === 0) return;
  await tx.product.update({ where: { id: productId }, data: { stock: agg._sum.stock ?? 0 } });
}

function label(line: StockLine) {
  const name = line.productName ? `"${line.productName}"` : 'Sản phẩm';
  return line.size || line.color ? `${name} (${line.size ?? '–'}/${line.color ?? '–'})` : name;
}

async function hasVariants(tx: Tx, productId: string) {
  return (await tx.productVariant.count({ where: { productId } })) > 0;
}

/**
 * Trừ tồn khi bán. Dùng điều kiện `stock >= quantity` ngay trong câu UPDATE nên
 * hai đơn đặt cùng lúc không thể bán vượt số hàng còn lại.
 */
export async function takeStock(tx: Tx, line: StockLine, quantity: number) {
  if (await hasVariants(tx, line.productId)) {
    if (!line.size || !line.color) {
      throw AppError.badRequest(`${label(line)}: vui lòng chọn size và màu`);
    }
    const res = await tx.productVariant.updateMany({
      where: { productId: line.productId, size: line.size, color: line.color, stock: { gte: quantity } },
      data: { stock: { decrement: quantity } },
    });
    if (res.count === 0) {
      const v = await tx.productVariant.findFirst({
        where: { productId: line.productId, size: line.size, color: line.color },
      });
      if (!v) throw AppError.badRequest(`${label(line)}: phân loại này không còn bán`);
      throw AppError.conflict(`${label(line)} không đủ hàng (còn ${v.stock})`);
    }
    await syncProductStock(tx, line.productId);
    return;
  }
  const res = await tx.product.updateMany({
    where: { id: line.productId, stock: { gte: quantity } },
    data: { stock: { decrement: quantity } },
  });
  if (res.count === 0) {
    const p = await tx.product.findUnique({ where: { id: line.productId }, select: { stock: true } });
    throw AppError.conflict(`${label(line)} không đủ hàng (còn ${p?.stock ?? 0})`);
  }
}

/**
 * Cộng tồn (nhập kho, hoàn kho khi hủy/trả). Nếu sản phẩm có biến thể mà dòng hàng
 * mang size/màu chưa có (vd nhập size mới, hoặc biến thể đã bị xóa khi sửa sản phẩm)
 * thì tạo biến thể đó — hàng nhập về không bị "mất" khỏi kho.
 */
export async function putStock(tx: Tx, line: StockLine, quantity: number, opts: { requireVariant?: boolean } = {}) {
  if (!(await hasVariants(tx, line.productId))) {
    // Sản phẩm không chia biến thể: tồn tổng là tồn thật.
    await tx.product.update({ where: { id: line.productId }, data: { stock: { increment: quantity } } });
    return;
  }
  if (!line.size || !line.color) {
    // Quản lý theo biến thể nhưng dòng hàng không nói rõ size/màu → không biết cộng vào đâu:
    // nhập kho thì báo lỗi; hoàn kho cho đơn dữ liệu cũ thì bỏ qua (có ghi log).
    if (opts.requireVariant) throw AppError.badRequest(`${label(line)}: vui lòng chọn size và màu`);
    console.warn(`[inventory] bỏ qua hoàn kho ${quantity} cho ${label(line)}: thiếu size/màu`);
    return;
  }
  await tx.productVariant.upsert({
    where: { productId_size_color: { productId: line.productId, size: line.size, color: line.color } },
    update: { stock: { increment: quantity } },
    create: { productId: line.productId, size: line.size, color: line.color, stock: quantity },
  });
  await syncProductStock(tx, line.productId);
}
