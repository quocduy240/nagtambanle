import { Hono } from 'hono';
import { COMPANY_INFO } from '../../../../shared/constants/company';
import { CreateOrderRequestSchema } from '../../../../shared/contracts/index';
import { NotFoundError, ValidationError } from '../../../shared/errors/app-error';
import type { AppBindings, AppVariables } from '../../../shared/types/env';
import { CreateOrderUseCase } from '../application/order.use-cases';
import { InMemoryOrderRepository } from '../infrastructure/order.repository';

export const ordersRoutes = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

const memoryRepo = new InMemoryOrderRepository();

ordersRoutes.post('/', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CreateOrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError('Thông tin đăng ký chưa hợp lệ', parsed.error.flatten());
  }

  const useCase = new CreateOrderUseCase(memoryRepo, memoryRepo);
  const order = await useCase.execute({
    courseId: parsed.data.courseId,
    customerName: parsed.data.customerName,
    customerEmail: parsed.data.customerEmail,
    customerPhone: parsed.data.customerPhone,
    bankBin: c.env.BANK_BIN ?? '970415',
    bankAccountNo: c.env.BANK_ACCOUNT_NO ?? '0909982345',
    bankAccountName: c.env.BANK_ACCOUNT_NAME ?? COMPANY_INFO.legalName,
  });

  return c.json({ item: order }, 201);
});

ordersRoutes.get('/:orderCode', async (c) => {
  const orderCode = c.req.param('orderCode');
  const order = await memoryRepo.findByOrderCode(orderCode);
  if (!order) {
    throw new NotFoundError('Không tìm thấy mã đơn hàng');
  }
  return c.json({ item: order });
});
