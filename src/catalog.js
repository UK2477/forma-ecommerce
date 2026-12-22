export const categories = ['Seating', 'Tables', 'Lighting', 'Decor']

// Shared by the storefront and the order endpoint. Prices are whole USD.
export const products = [
  {
    id: 'sora', name: 'Sora Lounge Chair', category: 'Seating', price: 1290,
    finish: 'Rust bouclé', size: '39″ W × 36″ D × 29″ H',
    description: 'A deep seat and a continuous curve of rust bouclé wrap around you. The low, concealed base gives Sora a soft silhouette from every angle.',
    detail: 'Kiln-dried hardwood frame, high-resilience foam and looped wool blend upholstery. Vacuum gently with a soft brush.',
    scene: 'hero', position: '69%', model: true,
  },
  {
    id: 'alto', name: 'Alto Side Table', category: 'Tables', price: 480,
    finish: 'Dark walnut', size: '17″ diameter × 20″ H',
    description: 'A generous disk rests on a gently tapered pedestal. Cut from walnut, each table shows a different pattern of dark and light grain.',
    detail: 'Solid walnut with an oil finish. Use coasters and wipe spills with a soft, dry cloth.',
    scene: 'hero', position: '100%', model: true,
  },
  {
    id: 'luma', name: 'Luma Table Lamp', category: 'Lighting', price: 360,
    finish: 'Opal glass & walnut', size: '14″ diameter × 15″ H',
    description: 'Light filters through a milky glass dome, casting a gentle glow onto the walnut base. A quiet companion for the bedside or a low shelf.',
    detail: 'Opal glass shade and walnut base with an inline switch. Uses one E26 LED bulb, 9 W maximum. Dust when cool.',
    scene: 'lighting', model: true,
  },
  {
    id: 'terra', name: 'Terra Vase', category: 'Decor', price: 115,
    finish: 'Sand stoneware', size: '8″ diameter × 10″ H',
    description: 'A short neck and a rounded body hold a single long stem or a loose arrangement of branches. A speckled glaze catches the light.',
    detail: 'Glazed stoneware. Hand wash in warm water and allow to air dry. Small variations in the glaze are natural.',
    scene: 'decor', model: true,
  },
  {
    id: 'milo', name: 'Milo Sofa', category: 'Seating', price: 2490,
    finish: 'Ivory bouclé', size: '88″ W × 38″ D × 30″ H',
    description: 'A long, uninterrupted seat with room for three. The arms turn softly into the back, with a low profile that keeps the room open.',
    detail: 'Engineered hardwood frame with foam padding and woven bouclé. Blot spills immediately and use professional upholstery cleaning.',
    scene: 'seating',
  },
  {
    id: 'orbit', name: 'Orbit Coffee Table', category: 'Tables', price: 890,
    finish: 'Dark walnut', size: '48″ W × 29″ D × 14″ H',
    description: 'An oval top balanced on three broad legs. Rounded edges leave an easy path around the sofa, with plenty of space for books and cups.',
    detail: 'Walnut veneer over a timber core with solid walnut edging. Use a barely damp cloth and dry promptly.',
    scene: 'tables', model: true,
  },
  {
    id: 'nori', name: 'Nori Pendant', category: 'Lighting', price: 265,
    finish: 'Ivory paper', size: '28″ diameter × 16″ H',
    description: 'A paper lantern stretched into a wide oval. Fine ribs give structure to the shade and soften the light over a dining table.',
    detail: 'Paper and wire frame with an adjustable 6 ft cord. Uses one E26 LED bulb, 9 W maximum. Hardwired installation.',
    scene: 'dining', position: '80%',
  },
  {
    id: 'wave', name: 'Wave Tray', category: 'Decor', price: 95,
    finish: 'Natural travertine', size: '11″ W × 8″ D × 1.5″ H',
    description: 'A shallow stone tray with a scalloped rim. Set it by the front door for keys or on a dresser for small keepsakes.',
    detail: 'Honed travertine. Each piece has unique mineral markings. Wipe clean with a damp cloth and avoid acidic cleaners.',
  },
  {
    id: 'aero', name: 'Aero Dining Chair', category: 'Seating', price: 395,
    finish: 'Oak & cord', size: '20″ W × 21″ D × 31″ H',
    description: 'A curved oak back meets a handwoven seat. Slender legs and an open frame bring a light touch to the dining table.',
    detail: 'Solid oak and woven paper cord. Dust regularly and keep the seat dry.',
    scene: 'dining', position: '75%',
  },
  {
    id: 'arlo', name: 'Arlo Dining Table', category: 'Tables', price: 1690,
    finish: 'Natural oak', size: '48″ diameter × 30″ H',
    description: 'A round table for four with a deeply fluted pedestal. The central base leaves room for legs and an extra chair at dinner.',
    detail: 'Oak veneer top with solid oak edging and an oak-clad base. Use trivets and a soft cloth for daily care.',
    scene: 'dining', position: '84%', model: true,
  },
  {
    id: 'arc', name: 'Arc Floor Lamp', category: 'Lighting', price: 530,
    finish: 'Brushed brass', size: '12″ W × 24″ D × 61″ H',
    description: 'A narrow brass stem curves above a reading chair. The dome shade directs light down onto the page.',
    detail: 'Brass-finished steel with a weighted base and foot switch. Takes one E26 LED bulb, 9 W maximum. Wipe with a dry cloth.',
  },
  {
    id: 'hollow', name: 'Hollow Bowl', category: 'Decor', price: 120,
    finish: 'Dark walnut', size: '12″ diameter × 4″ H',
    description: 'A low bowl turned to reveal the grain of the walnut. Its small foot casts a fine shadow on the tabletop.',
    detail: 'Oiled walnut. Clean by hand and dry right away. Keep away from standing water and direct heat.',
    scene: 'dining', position: '80%', model: true,
  },
  {
    id: 'otto', name: 'Otto Armchair', category: 'Seating', price: 1480,
    finish: 'Cognac leather', size: '30″ W × 34″ D × 31″ H',
    description: 'Cognac leather cushions settle into an open walnut frame. Broad, gently sloped arms give you a comfortable place to rest.',
    detail: 'Walnut and aniline leather. Dust with a soft cloth and keep out of prolonged direct sun.',
  },
  {
    id: 'pia', name: 'Pia Side Table', category: 'Tables', price: 465,
    finish: 'Natural travertine', size: '16″ diameter × 19″ H',
    description: 'An hourglass profile carved in warm pale stone. The natural pores and veins make each piece a little different.',
    detail: 'Honed travertine. Use coasters and clean with a pH-neutral stone cleaner.',
    model: true,
  },
  {
    id: 'dot', name: 'Dot Table Lamp', category: 'Lighting', price: 295,
    finish: 'Oxblood lacquer', size: '13″ diameter × 14″ H',
    description: 'A wide shade sits on a tapered base. Glossy red lacquer brings a small, vivid accent to a shelf or nightstand.',
    detail: 'Lacquered steel with an inline switch. Uses one E12 LED bulb, 5 W maximum. Dust with a soft cloth when cool.',
    model: true,
  },
  {
    id: 'loop', name: 'Loop Sculpture', category: 'Decor', price: 165,
    finish: 'Chalk ceramic', size: '10″ W × 4″ D × 13″ H',
    description: 'A single continuous ceramic loop frames a different view as you move around it. The chalky finish keeps reflections soft.',
    detail: 'Matte ceramic. For indoor display. Dust with a dry brush and lift from the base.',
  },
]

export const collections = [
  {
    id: 'signature', name: 'The Signature Collection', image: 'hero',
    title: ['The art of', 'living well.'], action: 'Shop collection',
    description: 'Rounded silhouettes, richly textured fabrics and warm walnut for the living room.',
    items: ['sora', 'alto', 'terra', 'milo', 'orbit', 'arc', 'otto', 'wave'],
    spots: [['sora', 59, 60], ['alto', 92, 55]],
  },
  {
    id: 'gather', name: 'The Dining Collection', image: 'dining',
    title: ['Room to', 'gather.'], action: 'Shop dining',
    description: 'Natural oak, handwoven seating and pieces for the shared table.',
    items: ['arlo', 'aero', 'hollow', 'nori', 'wave', 'terra'],
    spots: [['arlo', 70, 60], ['aero', 90, 53]],
  },
  {
    id: 'light', name: 'Lighting & Objects', image: 'light',
    title: ['A softer', 'light.'], action: 'Shop the edit',
    description: 'Sculptural lamps and small objects that bring warmth to a quiet corner.',
    items: ['luma', 'loop', 'dot', 'arc', 'pia', 'nori', 'alto', 'hollow'],
    spots: [['luma', 67, 51], ['loop', 90, 58]],
  },
]
export const newArrivals = ['sora', 'luma', 'pia', 'loop', 'nori', 'otto', 'wave', 'alto']
export const byId = new Map(products.map(p => [p.id, p]))
export const money = value => '$' + value.toLocaleString('en-US')
export const photo = id => '/images/' + id + '.webp'
export const maxQuantity = 10
export const shippingThreshold = 500

export function summarize(items, delivery = 'standard') {
  const subtotal = items.reduce((sum, item) => sum + byId.get(item.id).price * item.quantity, 0)
  const shipping = delivery === 'express' ? 75 : subtotal >= shippingThreshold || !subtotal ? 0 : 25
  return { subtotal, shipping, total: subtotal + shipping }
}
