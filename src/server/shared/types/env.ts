import type { NotificationQueueMessage } from '../queue/notification.types';

export interface AppBindings {
  DB?: D1Database;
  STORAGE?: R2Bucket;
  R2?: R2Bucket;
  CACHE_KV?: KVNamespace;
  KV?: KVNamespace;
  ORDER_ROOM?: DurableObjectNamespace;
  NOTIFICATION_QUEUE?: Queue<NotificationQueueMessage>;
  RETAIL_KNOWLEDGE_INDEX?: VectorizeIndex;
  FUNNEL_METRICS?: AnalyticsEngineDataset;
  ASSETS?: Fetcher;
  ADMIN_TOKEN?: string;
  ENVIRONMENT?: string;
  APP_URL?: string;
  BANK_BIN?: string;
  BANK_ACCOUNT_NO?: string;
  BANK_ACCOUNT_NAME?: string;
  JWT_SECRET?: string;
  SEPAY_WEBHOOK_SECRET?: string;
  RESEND_API_KEY?: string;
  ZALO_ZNS_ACCESS_TOKEN?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_ADMIN_CHAT_ID?: string;
  TURNSTILE_SECRET_KEY?: string;
  GEMINI_API_KEY?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  CF_STREAM_ACCOUNT_ID?: string;
  CF_STREAM_SIGNING_KEY?: string;
  CF_ACCOUNT_ID?: string;
  CF_API_TOKEN?: string;
}

export interface AppVariables {
  requestId: string;
  userId?: string;
  userEmail?: string;
  userRole?: 'admin' | 'instructor' | 'student';
  userName?: string;
}
