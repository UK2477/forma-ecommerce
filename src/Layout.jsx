import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, ChevronDown, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react'
import gsap from 'gsap'
import { byId, categories, money, photo, shippingThreshold, summarize } from './catalog'
import { Empty, LineItem, motionAllowed, Quantity } from './shared'
import { useStore } from './store'
import { searchProducts } from './search'

const links = [['Collections', '/collections'], ['New arrivals', '/new-arrivals'], ['Our story', '/our-story']]
const categoryLinks = [['Shop all', '/shop'], ...categories.map(name => [name, '/shop/' + name.toLowerCase()])]
const supportLinks = [['Order history', '/orders'], ['Shipping & returns', '/shipping'], ['FAQs', '/faq']]

function Brand() {
  return <Link className="brand" to="/" aria-label="Forma home">
    <img alt="" src="/forma.svg" />Forma
  </Link>
}

function Links({ entries }) {
  return entries.map(([label, route]) => <NavLink key={route} end to={route}>{label}</NavLink>)
}

export function Header() {
  const { count, saved, open } = useStore()
  const [expanded, setExpanded] = useState(false)
  const dropdown = useRef(null)
  const location = useLocation()
  useEffect(() => { setExpanded(false) }, [location])
  useEffect(() => {
    if (!expanded) return
    function outside(event) {
      if (!dropdown.current.contains(event.target)) setExpanded(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [expanded])

  return <header className="site-header">
    <div className="wrap">
      <div className="mobile-menu">
        <button className="icon-btn" aria-label="Open menu" onClick={() => open('menu')}><Menu /></button>
        <button className="icon-btn phone-search" aria-label="Search" onClick={() => open('search')}><Search /></button>
      </div>
      <Brand />
      <nav aria-label="Main navigation">
        <div className="relative" ref={dropdown}
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false) }}
          onKeyDown={e => { if (e.key === 'Escape') {
            dropdown.current.querySelector('button').focus()
            setExpanded(false)
          }}}>
          <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="flex items-center gap-1.5 py-3">
            Shop <ChevronDown size={15} className={expanded ? 'rotate-180' : ''} />
          </button>
          {expanded && <div className="shop-menu"><Links entries={categoryLinks} /></div>}
        </div>
        <Links entries={links} />
      </nav>
      <div className="header-tools">
        <button className="icon-btn wide-search" aria-label="Search" onClick={() => open('search')}><Search /></button>
        <Link className="icon-btn wishlist-link" to="/wishlist" aria-label={'Wishlist, ' + saved.length + ' saved'}>
          <Heart />{saved.length > 0 && <i />}
        </Link>
        <button className="icon-btn bag-btn" aria-label={'Shopping bag, ' + count + (count === 1 ? ' item' : ' items')} onClick={() => open('bag')}>
          <ShoppingBag /><span>{count}</span>
        </button>
      </div>
    </div>
  </header>
}

export function Footer() {
  return <footer>
    <div className="wrap">
      <div className="footer-top">
        <div><Brand /><p className="text-muted mt-4 text-sm">Furniture, lighting and objects for everyday living.</p></div>
        <nav aria-label="Shop"><strong>Shop</strong><Links entries={categoryLinks} /></nav>
        <nav aria-label="Discover"><strong>Discover</strong><Links entries={links} /><Link to="/wishlist">Wishlist</Link></nav>
        <nav aria-label="Help"><strong>Customer care</strong><Links entries={supportLinks} /></nav>
      </div>
      <div className="flex justify-between border-t border-black/15 text-xs py-6">
        <span>© {new Date().getFullYear()} Forma</span><span>United States &nbsp; / &nbsp; USD $</span>
      </div>
    </div>
  </footer>
}

function Bag() {
  const { items, setQuantity, close, toggleSave, saved } = useStore()
  const { subtotal, shipping } = summarize(items)
  if (!items.length) return <Empty title="Your bag is empty" />
  return <>
    <div className="overflow-y-auto grow px-6 sm:px-8">
      <div className="py-5 text-sm">
        {shipping ? 'Add ' + money(shippingThreshold - subtotal) + ' more for free standard shipping.' : 'Your order qualifies for free standard shipping.'}
        <div className="mt-3 h-1 bg-line"><div className="h-full bg-ink transition-all" style={{width: Math.min(100, subtotal/shippingThreshold * 100) + '%'}} /></div>
      </div>
      {items.map(({ id, quantity }) => <div className="py-5 border-t border-line" key={id}>
        <LineItem item={{id, quantity}} controls={
          <div className="flex flex-wrap gap-3 items-center pt-2 justify-between">
            <Quantity value={quantity} onChange={n => setQuantity(id, n)} />
            <button className="underline text-xs" onClick={() => setQuantity(id, 0)}>Remove</button>
          </div>
        } />
        <button className="flex gap-2 text-xs items-center text-muted hover:text-ink mt-3" onClick={() => {
          if (!saved.includes(id)) toggleSave(id)
          setQuantity(id, 0)
        }}><Heart size={14} />Move to wishlist</button>
      </div>)}
    </div>
    <div className="border-t border-line p-6 sm:p-8 space-y-4">
      <div className="flex justify-between text-lg font-medium"><span>Subtotal</span><span>{money(subtotal)}</span></div>
      <p className="text-sm text-muted">Shipping calculated at checkout.</p>
      <Link to="/checkout" className="btn w-full">Checkout <ArrowRight size={18} /></Link>
      <button onClick={close} className="block mx-auto text-sm underline">Continue shopping</button>
    </div>
  </>
}

function SearchPanel() {
  const { close } = useStore()
  const [term, setTerm] = useState('')
  const results = searchProducts(term)
  const navigate = useNavigate()
  return <div className="overflow-y-auto p-6 sm:p-8">
    <form className="flex border-b border-ink items-center" role="search" onSubmit={e => {
      e.preventDefault()
      close()
      navigate(term.trim() ? '/shop?q=' + encodeURIComponent(term.trim()) : '/shop')
    }}>
      <input type="search" className="grow w-full bg-transparent py-3 focus:outline-none" placeholder="Search products, materials…" aria-label="Search products"
        value={term} onChange={e => setTerm(e.target.value)} />
      <button className="icon-btn" aria-label="Submit search"><ArrowRight /></button>
    </form>
    <p className="my-6 eyebrow" aria-live="polite">{term ? results.length + (results.length === 1 ? ' result' : ' results') : 'Popular pieces'}</p>
    {!results.length && <p>Try another name, category or finish.</p>}
    <div className="space-y-4">
      {results.slice(0, 5).map(p => <Link key={p.id} to={'/product/' + p.id} className="flex items-center gap-4 text-sm group">
        <img width="80" className="rounded" src={photo(p.id)} alt="" />
        <div className="grow"><strong className="font-medium">{p.name}</strong><p className="mt-1 text-muted">{money(p.price)}</p></div>
        <ArrowUpRight size={18} className="group-hover:-translate-y-1 transition" />
      </Link>)}
      {results.length > 5 && <Link className="btn w-full" to={term ? '/shop?q=' + encodeURIComponent(term) : '/shop'}>View all {term ? 'results' : 'products'}</Link>}
    </div>
  </div>
}

export function Drawer() {
  const { close, count, panel } = useStore()
  const dialog = useRef(null)
  const title = { bag: 'Shopping bag (' + count + ')', menu: 'Menu', search: 'Search' }[panel]
  useLayoutEffect(() => {
    const node = dialog.current
    node.showModal()
    if (panel === 'search') node.querySelector('input').focus()
    if (motionAllowed()) gsap.fromTo(node, {xPercent: panel === 'menu' ? -100 : 100}, {xPercent: 0, duration: .36, ease: 'power3.out'})
    document.body.style.overflow = 'hidden'
    return () => {
      gsap.killTweensOf(node)
      document.body.style.overflow = ''
      node.close()
    }
  }, [panel])
  return <dialog ref={dialog} className={'drawer ' + panel} aria-labelledby="drawer-title"
    onCancel={close} onClick={e => { if (e.target === dialog.current || e.target.closest('a')) close() }}>
    <div className="flex flex-col h-full">
      <div className="px-6 sm:px-8 py-5 flex items-center justify-between border-b border-line">
        <h2 className="text-3xl" id="drawer-title">{title}</h2>
        <button onClick={close} className="icon-btn" aria-label="Close"><X /></button>
      </div>
      {panel === 'bag' && <Bag />}
      {panel === 'search' && <SearchPanel />}
      {panel === 'menu' && <nav aria-label="Mobile navigation" className="p-6 flex flex-col gap-5 overflow-y-auto">
        <Links entries={categoryLinks} /><hr /><Links entries={links} />
        <hr /><Link to="/wishlist">Wishlist</Link><Links entries={supportLinks} />
      </nav>}
    </div>
  </dialog>
}
