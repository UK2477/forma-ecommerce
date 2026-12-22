import express from 'express'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createReceipt, validateOrder } from './receipt.js'

export function orders(directory = process.env.ORDER_DIR || '.data/orders') {
  const api = express()
  api.disable('x-powered-by')
  api.use(express.json({ limit: '12kb' }))
  api.post('/orders', async (req, res) => {
    const error = validateOrder(req.body)
    if (error) return res.status(400).json({ error })
    const receipt = createReceipt(req.body)
    try {
      await mkdir(directory, { recursive: true })
      await writeFile(join(directory, receipt.id + '.json'), JSON.stringify(receipt), { flag: 'wx' })
      res.status(201).json(receipt)
    } catch {
      res.status(500).json({ error: 'We could not save the order. Please try again.' })
    }
  })
  api.get('/orders/:id', async (req, res) => {
    if (/^[a-f0-9-]{36}$/.test(req.params.id)) {
      try {
        const receipt = await readFile(join(directory, req.params.id + '.json'), 'utf8')
        return res.set('Cache-Control', 'no-store').type('json').send(receipt)
      } catch (error) {
        if (error.code !== 'ENOENT') return res.status(500).json({ error: 'Receipt unavailable.' })
      }
    }
    res.status(404).json({ error: 'Order not found.' })
  })
  api.use((req, res) => res.status(404).json({ error: 'Unknown request.' }))
  api.use((error, req, res, next) => res.status(error.status || 500).json({ error: 'Invalid request.' }))
  return api
}
