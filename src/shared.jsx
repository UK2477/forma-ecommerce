import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Heart, Minus, Plus } from 'lucide-react'
import gsap from 'gsap'
import { byId, maxQuantity, photo, money } from './catalog'
import { useStore } from './store'

export const motionAllowed = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useTitle(title) {
  useEffect(() => { document.title = title ? title + ' — Forma' : 'Forma — Furniture & Objects' }, [title])
}

export function Reveal({ children, className = '' }) {
  const root = useRef(null)
  useLayoutEffect(() => {
    const node = root.current
    if (!motionAllowed() || node.getBoundingClientRect().top < window.innerHeight) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        gsap.from(node, { y: 22, duration: 0.65, ease: 'power3.out', clearProps: 'transform' })
        observer.disconnect()
      }
    }, { rootMargin: '30px' })
    observer.observe(node)
    return () => {
      observer.disconnect()
      gsap.killTweensOf(node)
    }
  }, [])
  return <div ref={root} className={className}>{children}</div>
}

export function TextLink({ to, children }) {
  return <Link to={to} className="text-link">{children}<ArrowUpRight size={17} /></Link>
}

export function SectionTitle({ title, to, action }) {
  return <div className="section-title flex items-center justify-between gap-3">
    <h2>{title}</h2>
    {to && <TextLink to={to}>{action}</TextLink>}
  </div>
}

export function HeartButton({ product, className = '' }) {
  const { saved, toggleSave } = useStore()
  const active = saved.includes(product.id)
  return <button type="button" aria-pressed={active}
    aria-label={(active ? 'Remove from wishlist, ' : 'Save to wishlist, ') + product.name}
    className={'icon-btn ' + className + (active ? ' text-clay' : '')}
    onClick={() => toggleSave(product.id)}>
    <Heart size={20} fill={active ? 'currentColor' : 'none'} />
  </button>
}

export function ProductGrid({ list }) {
  const { add } = useStore()
  return <div className="card-grid product-grid">
    {list.map(p => <article key={p.id} className="relative group">
      <Link to={'/product/' + p.id} className="block">
        <div className="image-wrap">
          <img loading="lazy" src={photo(p.id)} alt={p.name + ' in ' + p.finish} />
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-x-3 gap-y-1 font-medium">
          <h3>{p.name}</h3><span>{money(p.price)}</span>
        </div>
        <div className="text-muted text-[.9em] mt-1">{p.finish}</div>
      </Link>
      <HeartButton product={p} className="absolute top-1 right-1 sm:top-2 sm:right-2 hover:bg-paper" />
      <button className="quick-add icon-btn" onClick={() => add(p.id)} aria-label={'Add to bag, ' + p.name}>
        <Plus size={20} />
      </button>
    </article>)}
  </div>
}

export function Quantity({ value, onChange, max = maxQuantity }) {
  return <div className="qty">
    <button type="button" onClick={() => onChange(value-1)} disabled={value <= 1} aria-label="Decrease quantity"><Minus size={15} /></button>
    <span aria-live="polite">{value}</span>
    <button type="button" onClick={() => onChange(value+1)} disabled={value >= max} aria-label="Increase quantity"><Plus size={15} /></button>
  </div>
}

export function LineItem({ item, controls }) {
  const p = byId.get(item.id)
  const { id, quantity } = item
  return <div className="flex gap-4 items-center text-sm">
    <Link to={'/product/' + id} className="shrink-0"><img className="w-20 sm:w-24 rounded" src={photo(id)} alt={p.name} /></Link>
    <div className="grow space-y-1">
      <div className="flex justify-between gap-3 font-medium">
        <Link to={'/product/' + id}>{item.name || p.name}</Link>
        <span>{money((item.price ?? p.price) * quantity)}</span>
      </div>
      <p className="text-muted">{p.finish}{!controls && ' × ' + quantity}</p>
      {controls}
    </div>
  </div>
}

export function Empty({ title, children }) {
  return <div className="text-center py-24 space-y-5">
    <h2>{title}</h2>{children}
    <Link className="btn" to="/shop">Explore the shop <ArrowRight size={18} /></Link>
  </div>
}

export function Breadcrumbs({ children }) {
  return <nav aria-label="Breadcrumb" className="crumbs">
    <Link to="/">Home</Link><span>/</span>{children}
  </nav>
}
