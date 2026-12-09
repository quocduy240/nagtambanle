export interface AppBindings {
  DB?: D1Database;
  STORAGE?: R2Bucket;
  CACHE_KV?: KVNamespace;
  ORDER_ROOM?: DurableObjectNamespace;
  NOTIFICATION_QUEUE?: Queue<NotificationQueuePayload>;
  RETAIL_KNOWLEDGE_INDEX?: VectorizeIndex;
  FUNNEL_METRICS?: AnalyticsEngineDataset;
  ASSETS?: Fetcher;
  ENVIRONMENT?: string;
  APP_URL?: string;
  BANK_BIN?: string;
  BANK_ACCOUNT_NO?: string;
  BANK_ACCOUNT_NAME?: string;
  JWT_SECRET?: string;
  SEPAY_WEBHOOK_SECRET?: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  GEMINI_API_KEY?: string;
}

export interface NotificationQueuePayload {
  type: 'order_paid_email' | 'zalo_zns_activation' | 'telegram_lead_alert' | 'renewal_reminder';
  recipientEmail?: string;
  recipientPhone?: string;
  orderCode?: string;
  courseTitle?: string;
  customerName?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface AppVariables {
  requestId: string;
  userId?: string;
  userRole?: 'admin' | 'instructor' | 'student';
}
