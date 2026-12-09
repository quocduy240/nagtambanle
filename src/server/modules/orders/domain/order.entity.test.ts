import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVietQrUrl,
  calculateOrderExpirationIso,
  generateOrderCode,
} from './order.entity';

test('generateOrderCode creates NTBL prefix with YYMMDD and 4 digits', () => {
  const code = generateOrderCode(new Date('2026-12-09T05:00:00.000Z'));
  assert.match(code, /^NTBL261209\d{4}$/);
});

test('buildVietQrUrl formats VietQR URL with integer VND amount and encoded orderCode', () => {
  const url = buildVietQrUrl({
    bankBin: '970415',
    accountNo: '0909982345',
    accountName: 'CONG TY TNHH TU VAN NANG TAM BAN LE',
    amountVnd: 12900000,
    orderCode: 'NTBL2612091234',
  });
  assert.ok(url.includes('https://img.vietqr.io/image/970415-0909982345-compact2.png'));
  assert.ok(url.includes('amount=12900000'));
  assert.ok(url.includes('addInfo=NTBL2612091234'));
});

test('calculateOrderExpirationIso adds 30 minutes by default', () => {
  const start = new Date('2026-12-09T05:00:00.000Z');
  assert.equal(calculateOrderExpirationIso(start), '2026-12-09T05:30:00.000Z');
});
