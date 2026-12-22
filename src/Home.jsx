import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { categories, collections, byId, photo, money, newArrivals } from './catalog'
import { motionAllowed, ProductGrid, Reveal, SectionTitle, TextLink, useTitle } from './shared'

const mobileSpots = [
  [[43, 73], [87, 76]],
  [[50, 74], [86, 73]],
  [[48, 64], [82, 81]],
]

function Hero() {
  const [index, setIndex] = useState(0)
  const slide = collections[index]
  const root = useRef(null)
  const previous = useRef(0)
  const start = useRef(null)
  function change(delta) {
    setIndex(i => (i + delta + collections.length) % collections.length)
  }

  useLayoutEffect(() => {
    const last = previous.current
    previous.current = index
    if (!motionAllowed() || last === index) return
    const context = gsap.context(() => {
      const photos = root.current.querySelectorAll('picture')
      gsap.set(photos[last], { opacity: 1, zIndex: 1 })
      gsap.fromTo(photos[index], { opacity: 0, zIndex: 2 }, {
        opacity: 1, duration: .68, ease: 'power2.out', clearProps: 'opacity,zIndex',
        onComplete: () => gsap.set(photos[last], { clearProps: 'opacity,zIndex' }),
      })
      gsap.from('.hero-copy > *, .spot', { opacity: 0, y: 12, delay: .06, duration: .5, stagger: .055, ease: 'power3.out', clearProps: 'opacity,transform' })
    }, root)
    return () => context.revert()
  }, [index])

  return <section ref={root} className="hero" aria-label="Featured collections" aria-roledescription="carousel"
    onTouchStart={e => { start.current = e.touches[0] }}
    onTouchEnd={e => {
      if (!start.current) return
      const dx = e.changedTouches[0].clientX - start.current.clientX
      const dy = e.changedTouches[0].clientY - start.current.clientY
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) change(dx > 0 ? -1 : 1)
      start.current = null
    }}>
    <div className="hero-images">
      {collections.map((c, i) => <picture key={c.id} data-current={i === index}>
        <source media="(max-width: 700px)" srcSet={photo(i ? c.image + '-mobile' : 'mobile')} />
        <img src={photo(c.image)} fetchPriority={i ? 'low' : 'high'} alt="" />
      </picture>)}
    </div>
    <div className="hero-copy" key={slide.id} aria-live="polite">
      <p className="eyebrow"><span />{slide.name}</p>
      <h1>{slide.title[0]}<br /><em>{slide.title[1]}</em></h1>
      <Link className="btn" to={'/collections/' + slide.id}>{slide.action}<ArrowUpRight size={19} /></Link>
    </div>
    {slide.spots.map(([id, x, y], i) => {
      const product = byId.get(id)
      const [mx, my] = mobileSpots[index][i]
      return <Link to={'/product/' + id} key={id} className="spot"
        style={{'--x': x + '%', '--y': y + '%', '--mobile-x': mx + '%', '--mobile-y': my + '%'}}
        aria-label={'Shop ' + product.name + ', ' + money(product.price)}>
        <span className="spot-plus"><Plus size={19} /></span>
        <span className="spot-label"><strong>{product.name}</strong>{money(product.price)}</span>
      </Link>
    })}
    <div className="slide-controls">
      <button className="circle" aria-label="Previous slide" onClick={() => change(-1)}><ArrowLeft size={18} /></button>
      <button className="circle" aria-label="Next slide" onClick={() => change(1)}><ArrowRight size={18} /></button>
      <div className="progress" aria-live="polite">
        <span>0{index + 1}</span><div><i style={{transform: 'translateX(' + 100 * index + '%)'}} /></div>
        <span>03</span>
      </div>
    </div>
  </section>
}

export function Home() {
  useTitle()
  return <>
    <Hero />
    <div className="wrap">
      <section className="category-section">
        <SectionTitle title="Shop by category" to="/shop" action="Shop all" />
        <div className="card-grid">
          {categories.map(name => <Link className="group" key={name} to={'/shop/' + name.toLowerCase()}>
            <div className="image-wrap">
              <img alt="" src={photo(name.toLowerCase())} />
            </div>
            <div className="flex items-center justify-between mt-3 text-base sm:text-xl tracking-tight">
              {name}<ArrowUpRight size={19} />
            </div>
          </Link>)}
        </div>
      </section>
      <Reveal className="section-spacing">
        <SectionTitle title="New arrivals" to="/new-arrivals" action="View all" />
        <ProductGrid list={newArrivals.slice(0, 4).map(id => byId.get(id))} />
      </Reveal>
    </div>
    <Reveal className="section-spacing editorial">
      <img loading="lazy" alt="Round oak table and woven chairs" src={photo('dining')} />
      <div>
        <p className="eyebrow">The dining collection</p>
        <h2>A place to <em>gather.</em></h2>
        <p>Oak, woven cord and soft paper light. Find a setting for slow breakfasts and dinners that stretch late into the evening.</p>
        <TextLink to="/collections/gather">Explore dining</TextLink>
      </div>
    </Reveal>
  </>
}
