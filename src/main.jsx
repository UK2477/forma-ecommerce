import { StrictMode, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './store'
import { Drawer, Footer, Header } from './Layout'
import { Home } from './Home'
import { Collections, ProductPage, Shop, Story } from './Shop'
import { Checkout, Information, Orders } from './Checkout'
import { Empty } from './shared'
import './styles.css'

function App() {
  const { panel } = useStore()
  const { pathname, search } = useLocation()
  const term = new URLSearchParams(search).get('q')
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [pathname, term])

  return <>
    <Header />
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop/:category?" element={<Shop />} />
        <Route path="/new-arrivals" element={<Shop mode="new" />} />
        <Route path="/wishlist" element={<Shop mode="wishlist" />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/collections/:collection" element={<Shop />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/our-story" element={<Story />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders/:id?" element={<Orders key={pathname} />} />
        <Route path="/shipping" element={<Information kind="shipping" />} />
        <Route path="/faq" element={<Information kind="faq" />} />
        <Route path="*" element={<Empty title="Page not found" />} />
      </Routes>
    </main>
    <Footer />
    {panel && <Drawer />}
  </>
}

createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><StoreProvider><App /></StoreProvider></BrowserRouter></StrictMode>
)
