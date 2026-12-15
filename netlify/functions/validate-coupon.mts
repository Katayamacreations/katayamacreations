import type { Config } from '@netlify/functions'
import { getUser } from '@netlify/identity'
import { checkCoupon } from './_coupons.mjs'

export default async (req: Request) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const user = await getUser().catch(() => null)
  if (!user) return Response.json({ ok: false, error: 'Please sign in to use a discount code.' }, { status: 401 })

  let body: { code?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }

  const result = await checkCoupon(user.id, body.code)
  if (!result.ok) return Response.json(result, { status: 400 })
  return Response.json({
    ok: true,
    code: result.coupon.code,
    amount: result.coupon.amount,
    description: result.coupon.description,
  })
}

export const config: Config = { path: '/api/validate-coupon' }
