import { getStore } from '@netlify/blobs'

export interface Coupon {
  code: string
  amount: number
  description: string
}

// Active discount codes. Codes are matched case-insensitively.
// Each code can be used once per customer account (cancelled orders don't count).
export const COUPONS: Record<string, Coupon> = {
  WELCOME5: { code: 'WELCOME5', amount: 5, description: '$5 off your order' },
}

export function normalizeCode(code: unknown): string {
  return typeof code === 'string' ? code.trim().toUpperCase() : ''
}

export function findCoupon(code: unknown): Coupon | null {
  return COUPONS[normalizeCode(code)] || null
}

export async function hasUsedCoupon(userId: string, code: string): Promise<boolean> {
  const store = getStore('orders')
  const { blobs } = await store.list({ prefix: `${userId}/` })
  for (const b of blobs) {
    const order = (await store.get(b.key, { type: 'json' }).catch(() => null)) as any
    if (!order) continue
    if (normalizeCode(order.couponCode) !== code) continue
    if (String(order.status || '').toLowerCase().trim() === 'cancelled') continue
    return true
  }
  return false
}

export type CouponCheck =
  | { ok: true; coupon: Coupon }
  | { ok: false; error: string }

export async function checkCoupon(userId: string, rawCode: unknown): Promise<CouponCheck> {
  const coupon = findCoupon(rawCode)
  if (!coupon) return { ok: false, error: "That code isn't valid." }
  if (await hasUsedCoupon(userId, coupon.code)) {
    return { ok: false, error: "You've already used this code on a previous order." }
  }
  return { ok: true, coupon }
}
