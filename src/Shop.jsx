import { lazy, Suspense, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Box, Check, ChevronDown, Image, Plus, Truck } from 'lucide-react'
import { byId, categories, collections, maxQuantity, money, newArrivals, photo, products } from './catalog'
import { Breadcrumbs, Empty, HeartButton, ProductGrid, Quantity, SectionTitle, TextLink, useTitle } from './shared'
import { useStore } from './store'
import { searchProducts } from './search'

const Viewer = lazy(() => import('./Viewer'))

export function Shop({ mode }) {
  const { saved } = useStore()
  const [params, setParams] = useSearchParams()
  const { category, collection } = useParams()
  const edit = collections.find(c => c.id === collection)
  const section = categories.find(c => c.toLowerCase() === category)
  const term = params.get('q')
  const sort = params.get('sort')
  const title = mode === 'wishlist' ? 'Wishlist' : mode === 'new' ? 'New arrivals'
    : edit?.name || section || (term ? 'Results for “' + term + '”' : 'Shop all')
  useTitle(title)
  if ((collection && !edit) || (category && !section)) return <Empty title="Page not found" />
  const ids = mode === 'wishlist' ? saved : mode === 'new' ? newArrivals : edit?.items
  const all = ids ? ids.map(id => byId.get(id)) : searchProducts(term || '')
  const filter = !section && all.some(p => p.category === params.get('category')) ? params.get('category') : ''
  const list = all.filter(p => (!section || section === p.category) && (!filter || p.category === filter))
  if (sort === 'asc') list.sort((a,b) => a.price - b.price)
  if (sort === 'desc') list.sort((a,b) => b.price - a.price)
  if (sort === 'name') list.sort((a,b) => a.name.localeCompare(b.name))

  function query(name, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const showAll = !(edit || term || mode)
  return <div className="wrap page">
    <Breadcrumbs>{edit && <><Link to="/collections">Collections</Link><span>/</span></>}{title}</Breadcrumbs>
    <h1>{title}</h1>
    {edit && <p className="mt-4 text-muted">{edit.description}</p>}
    {!!all.length && <div className="filter-row">
      <div className="flex flex-wrap gap-2">
        {['All', ...categories].map((name, index) => {
          const key = index ? name : ''
          if (key && !all.some(p => p.category === key)) return null
          return showAll
            ? <Link key={name} className="chip" aria-current={key === (section || '') ? 'page' : undefined}
                to={(key ? '/shop/' + key.toLowerCase() : '/shop') + (sort ? '?sort=' + sort : '')}>{name}</Link>
            : <button key={name} className="chip" aria-pressed={(filter || '') === key}
                onClick={() => query('category', key)}>{name}</button>
        })}
      </div>
      <div className="flex gap-5 items-center justify-between">
        <span className="text-muted">{list.length} {list.length === 1 ? 'piece' : 'pieces'}</span>
        <div className="relative flex items-center">
          <select aria-label="Sort by" value={sort || ''} className="appearance-none pr-6 bg-transparent cursor-pointer" onChange={e => query('sort', e.target.value)}>
            <option value="">Featured</option><option value="asc">Price, low to high</option>
            <option value="desc">Price, high to low</option><option value="name">Name, A–Z</option>
          </select>
          <ChevronDown size={16} className="absolute right-0 pointer-events-none" />
        </div>
      </div>
    </div>}
    {list.length ? <ProductGrid list={list} /> : mode === 'wishlist' && !saved.length
      ? <Empty title="Your wishlist is empty"><p>Tap the heart on any piece to save it here.</p></Empty>
      : <Empty title="No matching pieces"><p>Try another category or search term.</p></Empty>}
  </div>
}

export function ProductPage() {
  const { id } = useParams()
  const p = byId.get(id)
  useTitle(p?.name || 'Product not found')
  if (!p) return <Empty title="Product not found" />
  return <Product key={id} p={p} />
}

function Product({ p }) {
  const { items, add, open } = useStore()
  const [view, setView] = useState('photo')
  const [quantity, setQuantity] = useState(1)
  const current = items.find(item => item.id === p.id)?.quantity || 0
  const available = maxQuantity - current
  const amount = Math.min(available, quantity)
  const connected = collections.find(c => c.items.includes(p.id))
  const related = [...new Set([...connected.items, ...products.map(item => item.id)])]
    .filter(id => id !== p.id).slice(0, 4)
  return <div className="wrap page">
    <Breadcrumbs><Link to={'/shop/' + p.category.toLowerCase()}>{p.category}</Link><span>/</span>{p.name}</Breadcrumbs>
    <div className="detail">
      <div>
        <div className="product-stage">
          {view === 'model' ? <Suspense fallback={<span>Loading 3D preview…</span>}><Viewer product={p} /></Suspense> :
            <img className="w-full h-full object-cover" alt={p.name + (view === 'scene' ? ' at home' : '')}
              src={photo(view === 'scene' ? p.scene : p.id)} style={{ objectPosition: p.position }} />}
        </div>
        {(p.scene || p.model) && <div className="flex gap-2 mt-4 flex-wrap">
          <button className="chip" onClick={() => setView('photo')} aria-pressed={view === 'photo'}><Image size={16} />Product</button>
          {p.scene && <button className="chip" onClick={() => setView('scene')} aria-pressed={view === 'scene'}>In the room</button>}
          {p.model && <button className="chip" onClick={() => setView('model')} aria-pressed={view === 'model'}><Box size={16} />View in 3D</button>}
        </div>}
      </div>
      <div className="product-info">
        <div className="flex items-start justify-between gap-2">
          <h1>{p.name}</h1><HeartButton className="border border-line shrink-0" product={p} />
        </div>
        <p className="mt-3 text-xl">{money(p.price)}</p>
        <p className="my-6 leading-relaxed">{p.description}</p>
        <p className="text-muted text-sm">Finish <span className="ml-2 text-ink">{p.finish}</span></p>
        <p className="text-muted text-sm mt-2">Dimensions <span className="ml-2 text-ink">{p.size}</span></p>
        <div className="flex gap-3 my-6">
          {!!available && <Quantity max={available} value={amount} onChange={setQuantity} />}
          <button className="btn grow" onClick={() => available ? add(p.id, amount) : open('bag')}>
            {available ? <>Add to bag <Plus size={18} /></> : 'View bag'}
          </button>
        </div>
        {current > 0 && <p className="mt-[-10px] text-sm text-muted mb-4 flex items-center gap-2"><Check size={14} />{current} in your bag · Limit {maxQuantity} per order</p>}
        <p className="flex gap-2 items-center text-sm mb-6"><Truck size={18} />Free standard shipping on orders of $500+</p>
        <details><summary>Materials & care <Plus size={18} /></summary><p>{p.detail}</p></details>
        <details><summary>Shipping & returns <Plus size={18} /></summary>
          <p>Standard delivery takes 5–8 business days. Return unused pieces in their original packaging within 30 days. <Link className="underline" to="/shipping">See details</Link></p>
        </details>
      </div>
    </div>
    <section className="section-spacing">
      <SectionTitle title="Pairs well with" to={'/collections/' + connected.id} action="View collection" />
      <ProductGrid list={related.map(id => byId.get(id))} />
    </section>
  </div>
}

export function Collections() {
  useTitle('Collections')
  return <div className="wrap page">
    <Breadcrumbs>Collections</Breadcrumbs>
    <h1>Collections</h1>
    <div className="grid gap-12 mt-10">{collections.map(c =>
      <Link key={c.id} to={'/collections/' + c.id} className="group">
        <div className="image-wrap aspect-[1.6] md:aspect-[3]"><img src={photo(c.image)} alt="" className="object-right" /></div>
        <div className="flex justify-between mt-6 gap-4"><h2>{c.name}</h2><ArrowUpRight /></div>
        <p className="text-muted mt-2">{c.description}</p>
      </Link>)}</div>
  </div>
}

export function Story() {
  useTitle('Our story')
  return <div className="wrap page">
    <Breadcrumbs>Our story</Breadcrumbs>
    <div className="editorial">
      <img alt="A sculptural walnut lamp with opal shade" src={photo('light')} />
      <div>
        <p className="eyebrow">Our story</p>
        <h1>At home with <em>Forma.</em></h1>
        <p>Forma began with a chair. We wanted a seat deep enough to curl up in, with a low back that left the view across the room open. The Sora lounge chair became the starting point for our first collection.</p>
        <p>Today we follow that same idea from the dining table to the bedside. We pair simple forms with materials you can feel, from the texture of woven cord to the smooth edge of turned walnut.</p>
        <TextLink to="/collections">Discover our collections</TextLink>
      </div>
    </div>
  </div>
}
