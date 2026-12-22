import { getStore } from '@netlify/blobs'
import { createReceipt, validateOrder } from '../../server/receipt.js'

function json(data, status) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function handleRequest(request, store) {
  const path = new URL(request.url).pathname.replace(/^\/\.netlify\/functions/, '')
  if (request.method === 'POST' && path === '/api/orders') {
    if (!request.headers.get('content-type')?.startsWith('application/json')) {
      return json({ error: 'JSON required.' }, 415)
    }
    const bytes = await request.arrayBuffer()
    if (bytes.byteLength > 12 * 1024) return json({ error: 'Order too large.' }, 413)
    let data
    try {
      data = JSON.parse(new TextDecoder().decode(bytes))
    } catch {
      return json({ error: 'Invalid JSON.' }, 400)
    }
    const error = validateOrder(data)
    if (error) return json({ error }, 400)
    const receipt = createReceipt(data)
    await store.setJSON(receipt.id, receipt)
    return json(receipt, 201)
  }
  const match = /^\/api\/orders\/([a-f0-9-]{36})$/.exec(path)
  if (request.method === 'GET' && match) {
    const receipt = await store.get(match[1], { type: 'json', consistency: 'strong' })
    if (receipt) return json(receipt, 200)
  }
  return json({ error: 'Order not found.' }, 404)
}

export default async function handler(request) {
  try {
    return await handleRequest(request, getStore('forma-demo-receipts'))
  } catch {
    return json({ error: 'Receipt storage unavailable. Please try again.' }, 503)
  }
}
