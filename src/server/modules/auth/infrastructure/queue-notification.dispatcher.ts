import type { NotificationQueueMessage } from '../../../shared/queue/notification.types';
import type { AppBindings } from '../../../shared/types/env';
import type { NotificationDispatcher } from '../application/ports';

export class QueueNotificationDispatcher implements NotificationDispatcher {
  constructor(
    private readonly queue?: Queue<NotificationQueueMessage>,
    private readonly env?: AppBindings
  ) {}

  async dispatch(message: NotificationQueueMessage): Promise<void> {
    if (this.queue) {
      await this.queue.send(message);
      return;
    }

    if (this.env) {
      await processNotificationMessage(message, this.env);
    }
  }
}

export async function processNotificationMessage(
  message: NotificationQueueMessage,
  env: AppBindings
): Promise<void> {
  if (message.type === 'SEND_OTP_EMAIL') {
    if (!env.RESEND_API_KEY) {
      return;
    }
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Nâng Tầm Bán Lẻ <donghanh@nangtambanle.com>',
        to: [message.email],
        subject: `Mã xác thực đăng nhập Nâng Tầm Bán Lẻ: ${message.otpCode}`,
        html: `<p>Xin chào,</p><p>Mã OTP đăng nhập Cổng Học viên của bạn là: <strong>${message.otpCode}</strong> (có hiệu lực trong ${message.expiresMinutes} phút).</p><p>Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.</p>`,
      }),
    });
    return;
  }

  if (message.type === 'SEND_COURSE_ACTIVATED_EMAIL') {
    if (!env.RESEND_API_KEY) return;
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Nâng Tầm Bán Lẻ <donghanh@nangtambanle.com>',
        to: [message.email],
        subject: `Kích hoạt thành công khóa học ${message.courseTitle} (${message.orderCode})`,
        html: `<p>Chúc mừng ${message.customerName},</p><p>Đơn hàng <strong>${message.orderCode}</strong> đã được xác nhận thanh toán. Bạn có thể truy cập khóa học tại <a href="${message.portalUrl}">${message.portalUrl}</a> và tham gia nhóm Zalo lớp: <a href="${message.zaloGroupUrl}">${message.zaloGroupUrl}</a>.</p>`,
      }),
    });
    return;
  }

  if (message.type === 'SEND_ZALO_ZNS') {
    if (!env.ZALO_ZNS_ACCESS_TOKEN) return;
    await fetch('https://business.openapi.zalo.me/message/template', {
      method: 'POST',
      headers: {
        access_token: env.ZALO_ZNS_ACCESS_TOKEN,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone: message.phone,
        template_id: 'course_activated_ntbl',
        template_data: {
          customer_name: message.customerName,
          course_title: message.courseTitle,
          order_code: message.orderCode,
          zalo_group_url: message.zaloGroupUrl,
        },
      }),
    });
    return;
  }

  if (message.type === 'SEND_TELEGRAM_ALERT') {
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_ADMIN_CHAT_ID) return;
    await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_ADMIN_CHAT_ID,
        text: `${message.title}\n${message.details}`,
      }),
    });
  }
}
