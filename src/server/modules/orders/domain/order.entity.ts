import type { OrderStatus } from '../../../../shared/constants/company';
import type { VatInvoiceDto } from '../../../../shared/contracts/index';

export interface OrderEntity {
  id: string;
  orderCode: string;
  courseId: string;
  courseTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  amountVnd: number;
  paymentStatus: OrderStatus;
  qrUrl: string;
  wsUrl: string;
  vatInvoice: VatInvoiceDto | null;
  paidAt: string | null;
  expiresAt: string;
  createdAt: string;
}

export function generateOrderCode(now: Date = new Date()): string {
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `NTBL${yy}${mm}${dd}${rand}`;
}

export function buildVietQRUrl(params: {
  bankBin: string;
  accountNo: string;
  accountName: string;
  amountVnd: number;
  orderCode: string;
}): string {
  const encodedName = encodeURIComponent(params.accountName);
  const encodedInfo = encodeURIComponent(params.orderCode);
  return `https://img.vietqr.io/image/${params.bankBin}-${params.accountNo}-compact2.png?amount=${params.amountVnd}&addInfo=${encodedInfo}&accountName=${encodedName}`;
}

export const buildVietQrUrl = buildVietQRUrl;

export function extractOrderCodeFromTransfer(transferContent: string): string | null {
  const match = transferContent.toUpperCase().match(/NTBL\d{10}/);
  return match ? match[0] : null;
}

export function calculateOrderExpirationIso(now: Date = new Date(), ttlMinutes = 30): string {
  return new Date(now.getTime() + ttlMinutes * 60 * 1000).toISOString();
}
