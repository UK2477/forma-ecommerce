import express from 'express'
import { resolve } from 'node:path'
import { orders } from './orders.js'

const site = express()
site.disable('x-powered-by')
site.use('/api', orders())
site.use(express.static('dist'))
site.get('/{*path}', (req, res) => res.sendFile(resolve('dist/index.html')))
const port = Number(process.env.PORT || 3000)
site.listen(port, () => console.log('Forma running at http://localhost:' + port))
