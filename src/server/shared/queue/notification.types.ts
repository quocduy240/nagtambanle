export type NotificationQueueMessage =
  | {
      type: 'SEND_OTP_EMAIL';
      email: string;
      otpCode: string;
      expiresMinutes: number;
    }
  | {
      type: 'SEND_COURSE_ACTIVATED_EMAIL';
      email: string;
      customerName: string;
      courseTitle: string;
      orderCode: string;
      zaloGroupUrl: string;
      portalUrl: string;
    }
  | {
      type: 'SEND_ZALO_ZNS';
      phone: string;
      customerName: string;
      courseTitle: string;
      orderCode: string;
      zaloGroupUrl: string;
    }
  | {
      type: 'SEND_TELEGRAM_ALERT';
      title: string;
      details: string;
    }
  | {
      type: 'SYNC_EXPIRY_REMINDER';
      email: string;
      customerName: string;
      courseTitle: string;
      daysRemaining: number;
    };
