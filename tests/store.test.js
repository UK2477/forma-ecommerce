import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { byId, products, categories, collections, newArrivals, summarize } from '../src/catalog.js'
import { searchProducts } from '../src/search.js'
import { validateOrder } from '../server/receipt.js'
import { handleRequest } from '../netlify/functions/api.mjs'
import { createModel } from '../src/models.js'
import { Box3 } from 'three'

const order = {
  items: [{ id: 'alto', quantity: 1 }], delivery: 'standard',
  address: { name: 'Sample', street: 'Test', city: 'Example', region: 'NY', zip: '10001', email: 'sample@example.org' }
}

test('catalog and collection references are complete', () => {
  assert.equal(byId.size, products.length)
  for (const p of products) {
    assert.ok(categories.includes(p.category))
    assert.ok(collections.some(c => c.items.includes(p.id)))
    assert.ok(existsSync('public/images/'+p.id+'.webp'))
    if (p.scene) assert.ok(existsSync('public/images/'+p.scene+'.webp'))
  }
  for (const c of collections) {
    assert.ok(c.items.every(id => byId.has(id)))
    assert.ok(c.spots.every(([id]) => c.items.includes(id)))
  }
  assert.ok(newArrivals.every(id => byId.has(id)))
})

test('all interactive models have finite dimensions', () => {
  for (const p of products.filter(p => p.model)) {
    const bounds = new Box3().setFromObject(createModel(p.id))
    assert.ok(!bounds.isEmpty())
    assert.ok(Number.isFinite(bounds.max.x + bounds.max.y + bounds.max.z))
  }
})

test('search handles accents, finish and category', () => {
  assert.equal(searchProducts('BOUCLE Rust')[0].id, 'sora')
  assert.equal(searchProducts('Oak tables')[0].id, 'arlo')
  assert.equal(searchProducts('no match').length, 0)
})

test('use catalog prices and apply shipping once', () => {
  assert.deepEqual(summarize([...order.items]), {subtotal:480, shipping:25, total:505})
  assert.equal(summarize([{id: 'alto', quantity:2, price:1}]).total, 960)
  assert.equal(summarize([{id:'sora',quantity:2}], 'express').total, 2655)
  assert.equal(summarize([]).total, 0)
})

test('order input validation', () => {
  assert.equal(validateOrder(order), undefined)
  for (const items of [null, [], [null], [1], [...order.items, ...order.items],
    [{id:'not-found',quantity:1}], ...[-1,0,1.1,11,'1'].map(quantity => [{id:'alto',quantity}])]) {
    assert.ok(validateOrder({...order, items}))
  }
  assert.ok(validateOrder({...order, delivery:'invalid'}))
  for (const invalid of [{city: '  '}, {email: 'invalid'}, {zip: '12'}]) {
    assert.ok(validateOrder({...order, address:{...order.address,...invalid}}))
  }
})

test('Netlify order routes store and retrieve a priced receipt without contact details', async () => {
  const records = new Map()
  const store = {
    setJSON: (key, value) => records.set(key, value),
    get: key => records.get(key),
  }
  const post = body => handleRequest(new Request('https://example.org/api/orders', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  }), store)
  assert.equal((await post('not json')).status, 400)
  assert.equal((await post('{}')).status, 400)
  assert.equal((await post(' '.repeat(13000))).status, 413)
  assert.equal(records.size, 0)
  const result = await post(JSON.stringify({ ...order, total: 1 }))
  assert.equal(result.status, 201)
  const receipt = await result.json()
  assert.equal(receipt.total, 505)
  assert.equal(records.size, 1)
  assert.equal(JSON.stringify(records.get(receipt.id)).includes(order.address.email), false)
  for (const prefix of ['/api/orders/', '/.netlify/functions/api/orders/']) {
    const url = 'https://example.org' + prefix
    const read = await handleRequest(new Request(url + receipt.id), store)
    assert.equal(read.status, 200)
    assert.deepEqual(await read.json(), receipt)
    assert.equal((await handleRequest(new Request(url + '0'.repeat(36)), store)).status, 404)
  }
})
