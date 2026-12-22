import { createContext, useContext, useEffect, useState } from 'react'
import { byId, maxQuantity } from './catalog'

const Store = createContext(null)
export const useStore = () => useContext(Store)

function useStoredList(key, valid) {
  const [list, setList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)).filter(valid)
    } catch {
      return []
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(list)) } catch { /* Private browsing */ }
  }, [key, list])
  return [list, setList]
}

export function StoreProvider({ children }) {
  const [items, setItems] = useStoredList('forma-bag', line =>
    byId.has(line?.id) && Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= maxQuantity)
  const [saved, setSaved] = useStoredList('forma-wishlist', id => byId.has(id))
  const [receipts, setReceipts] = useStoredList('forma-receipts', r => r?.id && r?.items)
  const [panel, setPanel] = useState(null)
  const count = items.reduce((sum, item) => sum + item.quantity, 0)

  function toggleSave(id) {
    setSaved(prev => prev.includes(id) ? prev.filter(item => item !== id) : [id, ...prev])
  }
  function setQuantity(id, quantity) {
    setItems(prev => {
      if (!quantity) return prev.filter(line => line.id !== id)
      const entry = { id, quantity: Math.min(maxQuantity, quantity) }
      return prev.some(line => line.id === id)
        ? prev.map(line => line.id === id ? entry : line)
        : [...prev, entry]
    })
  }
  function add(id, amount = 1) {
    setQuantity(id, (items.find(item => item.id === id)?.quantity || 0) + amount)
    setPanel('bag')
  }
  function complete(receipt) {
    setReceipts(prev => [receipt, ...prev].slice(0, 50))
    setItems([])
  }
  return <Store.Provider value={{ items, count, saved, panel, receipts, toggleSave, setQuantity,
    open: setPanel, close: () => setPanel(null), add, complete }}>
    {children}
  </Store.Provider>
}
