import type { MiddlewareHandler } from 'hono';
import { NOINDEX_ROUTE_PREFIXES } from '../../../shared/constants/company';
import type { AppBindings, AppVariables } from '../types/env';

const STATIC_LEGACY_REDIRECTS: Record<string, string> = {
  '/contact': '/lien-he',
  '/contact/': '/lien-he',
  '/khoa-hoc-van-hanh-noi-bo-hanh-trinh-nhan-vien': '/khoa-hoc/van-hanh-noi-bo',
  '/tat-tan-tat-ve-mat-bang': '/khoa-hoc/mat-bang',
  '/lua-chon-thiet-ke-va-nuoi-song-trai-nghiem-khach-hang': '/sach',
};

export const redirectsMiddleware: MiddlewareHandler<{
  Bindings: AppBindings;
  Variables: AppVariables;
}> = async (c, next) => {
  const path = new URL(c.req.url).pathname;

  const staticTarget = STATIC_LEGACY_REDIRECTS[path];
  if (staticTarget) {
    return c.redirect(staticTarget, 301);
  }

  if (c.env.CACHE_KV) {
    const kvTarget = await c.env.CACHE_KV.get(`redirect:${path}`);
    if (kvTarget) {
      return c.redirect(kvTarget, 301);
    }
  }

  await next();
};

export const seoHeadersMiddleware: MiddlewareHandler<{
  Bindings: AppBindings;
  Variables: AppVariables;
}> = async (c, next) => {
  await next();
  const path = new URL(c.req.url).pathname;
  const shouldNoindex = NOINDEX_ROUTE_PREFIXES.some((prefix) => path.startsWith(prefix));
  if (shouldNoindex) {
    c.header('X-Robots-Tag', 'noindex, nofollow');
  }
};
