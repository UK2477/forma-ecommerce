import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Check, Plus } from 'lucide-react'
import { useStore } from './store'
import { money, summarize } from './catalog'
import { Breadcrumbs, Empty, LineItem, useTitle } from './shared'

function Summary({ order }) {
  return <div className="space-y-5">
    {order.items.map(item => <LineItem key={item.id} item={item} />)}
    <div className="space-y-3 border-t border-line pt-5 text-sm">
      <div className="flex justify-between"><span>Subtotal</span>{money(order.subtotal)}</div>
      <div className="flex justify-between"><span className="capitalize">{order.delivery} shipping</span>{order.shipping ? money(order.shipping) : 'Free'}</div>
      <div className="flex justify-between text-xl border-t border-line pt-4 font-medium"><span>Total</span>USD {money(order.total)}</div>
    </div>
  </div>
}

const fields = [
  ['email', 'Email', 'email'], ['name', 'Full name', 'name'],
  ['street', 'Street address', 'street-address'], ['city', 'City', 'address-level2'],
  ['region', 'State', 'address-level1'], ['zip', 'ZIP code', 'postal-code'],
]

export function Checkout() {
  useTitle('Checkout')
  const { items, complete, open } = useStore()
  const navigate = useNavigate()
  const [delivery, setDelivery] = useState('standard')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const summary = summarize(items, delivery)
  if (!items.length) return <Empty title="Your bag is empty" />

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const address = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, address, delivery }),
      })
      const data = await response.json()
      if (!response.ok) return setError(data.error || 'Unable to create your order.')
      complete(data)
      navigate('/orders/' + data.id, { replace: true })
    } catch {
      setError('The order service is unavailable. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return <div className="wrap page max-w-6xl">
    <Breadcrumbs><button onClick={() => open('bag')}>Shopping bag</button><span>/</span>Checkout</Breadcrumbs>
    <h1>Checkout</h1>
    <div className="checkout">
      <aside>
        <div className="flex justify-between mb-5 items-center"><h2>Order summary</h2><button disabled={busy} className="text-sm underline" onClick={() => open('bag')}>Edit bag</button></div>
        <Summary order={{items, delivery, ...summary}} />
      </aside>
      <form onSubmit={submit} className="space-y-7">
        <p className="p-4 border border-line rounded text-sm leading-relaxed"><strong>Demo checkout.</strong> Use sample details. No payment or shipment will be made. Your contact details and address are discarded.</p>
        <fieldset disabled={busy} className="grid grid-cols-2 gap-4">
          <legend className="font-serif text-3xl mb-4">Delivery address</legend>
          {fields.map(([name, label, auto], i) => <label className={i < 4 ? 'col-span-2' : ''} key={name}>{label}
            <input className="field" type={name === 'email' ? 'email' : 'text'} name={name} autoComplete={auto}
              required maxLength={150} pattern={name === 'zip' ? '[0-9]{5}(-[0-9]{4})?' : undefined}
              placeholder={name === 'zip' ? '10001' : ''} />
          </label>)}
          <label className="col-span-2">Country<input className="field bg-stonewash" value="United States" readOnly /></label>
        </fieldset>
        <fieldset disabled={busy}>
          <legend className="font-serif text-3xl mb-3">Shipping method</legend>
          {['standard', 'express'].map(method =>
            <label className="flex items-center gap-3 py-4 border-t border-line cursor-pointer" key={method}>
              <input type="radio" name="method" className="accent-ink" checked={delivery === method} onChange={() => setDelivery(method)} />
              <span className="grow">{method === 'standard' ? 'Standard · 5–8 business days' : 'Express · 2–3 business days'}</span>
              {money(summarize(items, method).shipping).replace(/^\$0$/, 'Free')}
            </label>)}
        </fieldset>
        {error && <p role="alert" className="text-clay">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Placing order…' : 'Place demo order · ' + money(summary.total)}<ArrowRight size={18} /></button>
      </form>
    </div>
  </div>
}

export function Orders() {
  const { id } = useParams()
  const { receipts } = useStore()
  const local = receipts.find(r => r.id === id)
  const [remote, setRemote] = useState(null)
  const [error, setError] = useState(false)
  const receipt = local || remote
  useTitle(id ? 'Order confirmation' : 'Order history')
  useEffect(() => {
    if (local || !id) return
    const controller = new AbortController()
    fetch('/api/orders/' + encodeURIComponent(id), { signal: controller.signal })
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(setRemote)
      .catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [local, id])

  if (id && !receipt) return <div className="wrap page"><h2>{error ? 'Receipt unavailable' : 'Loading receipt…'}</h2><Link to="/orders" className="underline">Order history</Link></div>
  if (!id && !receipts.length) return <Empty title="No orders on this device" />
  return <div className="wrap page max-w-2xl">
    <Breadcrumbs>{id ? <><Link to="/orders">Order history</Link><span>/</span>Receipt</> : 'Order history'}</Breadcrumbs>
    {id ? <>
      <Check className="mb-4 rounded-full bg-stonewash p-3" size={50} />
      <h1>Demo order placed</h1>
      <p className="mb-8 mt-4">Order #{id.slice(0,8).toUpperCase()} · {new Date(receipt.date).toLocaleDateString()}</p>
      <Summary order={receipt} />
      <p className="text-muted my-7">This is a demo receipt. No payment or delivery will take place.</p>
      <Link className="btn" to="/shop">Continue shopping <ArrowRight size={18} /></Link>
    </> : <>
      <h1>Order history</h1>
      <p className="my-7">Demo orders placed on this device.</p>
      {receipts.map(r => <Link className="flex gap-4 items-center border-t border-line py-5 text-sm" key={r.id} to={'/orders/' + r.id}>
        <span className="grow">#{r.id.slice(0,8).toUpperCase()} · {new Date(r.date).toLocaleDateString()}</span>
        <span>{money(r.total)}</span><ArrowRight size={16} />
      </Link>)}
    </>}
  </div>
}

const info = {
  shipping: ['Shipping & returns',
    ['Where do you deliver?', 'The demo supports addresses in the United States. Orders are simulated and no items are shipped.'],
    ['How much is shipping?', 'Standard shipping is $25, or free on orders of $500 or more. Allow 5–8 business days. Express shipping costs $75 and takes 2–3 business days.'],
    ['What is the return window?', 'The example store policy allows 30 days after delivery for unused items in their original packaging. Demo orders require no returns.']],
  faq: ['FAQs',
    ['Can I place a real order?', 'This is a demonstration store. You can explore the full checkout with sample details. No payments or deliveries are processed.'],
    ['How do I view a piece in 3D?', 'Select View in 3D on a supported product, then drag to rotate. The models illustrate shape and proportions. Use the listed dimensions when measuring your space.'],
    ['How do I save a piece?', 'Select the heart on a product to add it to your wishlist. Your wishlist and bag are saved in this browser.'],
    ['Where do I find my receipt?', 'Go to Order history on this device to see recent demo receipts. You can also bookmark the order confirmation page.']],
}

export function Information({ kind }) {
  const [title, ...entries] = info[kind]
  useTitle(title)
  return <div className="wrap page max-w-3xl">
    <Breadcrumbs>{title}</Breadcrumbs>
    <h1 className="mb-10">{title}</h1>
    {entries.map(([q,a]) => <details key={q}><summary>{q}<Plus size={18} /></summary><p>{a}</p></details>)}
  </div>
}
