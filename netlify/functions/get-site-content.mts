import type { Context } from '@netlify/functions'
import { getStore } from '@netlify/blobs'

export default async (_req: Request, _context: Context) => {
  const store = getStore('site-config')

  const [products, photos] = await Promise.all([
    store.get('products', { type: 'json' }).catch(() => null),
    store.get('photos-index', { type: 'json' }).catch(() => null),
  ])

  return Response.json({
    products: Array.isArray(products) ? products.map(normalizeProduct) : [],
    photos: Array.isArray(photos) ? photos : [],
  })
}

function normalizeProduct(product: any) {
  if (product && (product.id === 'kindle' || /kindle/i.test(String(product.label || '')))) {
    return { ...product, price: 22, suffix: '' }
  }
  const label = String(product?.label || '')
  if (product && (product.id === 'ultimate' || /ultimate|deluxe/i.test(label))) {
    return { ...product, price: 45, suffix: '' }
  }
  if (product && (product.id === 'original' || /blind date with a book/i.test(label))) {
    return { ...product, price: 25, suffix: '' }
  }
  return product
}
