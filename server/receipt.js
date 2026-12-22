import { randomUUID } from 'node:crypto'
import { byId, maxQuantity, summarize } from '../src/catalog.js'

export function validateOrder(body) {
  const { items, delivery, address } = body ?? {}
  if (!Array.isArray(items) || !items.length || items.length > byId.size ||
      items.some(line => !line || !byId.has(line.id) || !Number.isInteger(line.quantity)
        || line.quantity < 1 || line.quantity > maxQuantity) ||
      new Set(items.map(line => line.id)).size !== items.length) {
    return 'Please check your bag and quantities.'
  }
  if (!['standard', 'express'].includes(delivery)) return 'Select a delivery option.'
  if (['name', 'street', 'city', 'region', 'zip', 'email'].some(field =>
    typeof address?.[field] !== 'string' || !address[field].trim() || address[field].length > 150
  )) return 'Enter a complete delivery address.'
  if (!/^\S+@[^@\s]+\.[^@\s]+$/.test(address.email)) return 'Enter a valid email address.'
  if (!/^\d{5}(-\d{4})?$/.test(address.zip)) return 'Enter a valid US ZIP code.'
}

// Both hosts use catalog prices and leave contact details out of receipts.
export function createReceipt(body) {
  const { delivery } = body
  const items = body.items.map(({ id, quantity }) => ({
    id, quantity, price: byId.get(id).price, name: byId.get(id).name,
  }))
  return {
    id: randomUUID(), date: new Date().toISOString(), items,
    delivery, ...summarize(items, delivery),
  }
}
