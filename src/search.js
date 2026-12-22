import { products } from './catalog.js'

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export function searchProducts(term) {
  const keywords = normalize(term).trim().split(/\s+/)
  return products.filter(product => {
    const text = normalize([product.name, product.category, product.finish].join(' '))
    return keywords.every(keyword => text.includes(keyword))
  })
}
