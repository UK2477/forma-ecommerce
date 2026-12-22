import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'

// Small, tileable surface maps keep the viewer independent of external textures.
function surface(kind) {
  const width = 512
  const pixels = new Uint8Array(width * width * 4)
  for (let y = 0; y < width; y++) {
    for (let x = 0; x < width; x++) {
      const noise = Math.random()
      const v = y / width * Math.PI * 2
      const u = x / width * Math.PI * 2
      const grain = u + .05 * Math.cos(3*u + Math.sin(v)) + .015 * Math.sin(8*u + v)
      let value = 238 + noise * 17
      if (kind === 'wood') value = 200 + 17*Math.sin(grain*48) + 14*Math.sin(grain*95) + 20*Math.sin(grain*11) + 14*noise
      if (kind === 'fabric') value = 155 + 100*noise
      if (kind === 'stone') value = noise < .03 ? 125 : 229 + Math.sin(v*15 + Math.cos(u))*9 + noise*16
      const i = (y * width + x)*4
      pixels[i] = pixels[i+1] = pixels[i+2] = Math.min(255, value)
      pixels[i+3] = 255
    }
  }
  const map = new T.DataTexture(pixels, width, width)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(kind === 'fabric' ? 1.7 : 2, 1)
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

function material(color, kind) {
  const map = kind ? surface(kind) : null
  return new T.MeshStandardMaterial({
    color, map, bumpMap: map, bumpScale: kind === 'fabric' ? .04 : .005,
    roughness: kind === 'fabric' ? 1 : .55, side: T.DoubleSide,
  })
}

const power = (n, exponent) => Math.sign(n) * Math.abs(n)**exponent

export function createModel(id) {
  const group = new T.Group()
  function part(geometry, finish, x=0, y=0, z=0) {
    const mesh = new T.Mesh(geometry, finish)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.position.set(x, y, z)
    group.add(mesh)
    return mesh
  }
  function cylinder(radius, height, y, mat, top = radius) {
    return part(new T.CylinderGeometry(top, radius, height, 96), mat, 0, y)
  }
  function turned(points, mat) {
    return part(new T.LatheGeometry(points.map(([r,h]) => new T.Vector2(r,h)), 96), mat)
  }
  const wood = () => material(0x805238, 'wood')
  const stone = () => material(0xe2c5a5, 'stone')
  if (id === 'sora') {
    const fabric = material(0xd55e21, 'fabric')
    const base = fabric.clone()
    base.color.set(0x9b4319)
    cylinder(.78, .16, .085, base).scale.z = .95
    // A deep rounded seat in front of a swept, tapered back and two curved arms.
    part(new ParametricGeometry((u,v,p) => {
      const a = 2*Math.PI*u, b = (v-.5)*Math.PI
      const r = power(Math.cos(b), .65)
      p.set(.797*r*power(Math.cos(a),.85), .29*power(Math.sin(b),.65), .77*r*power(Math.sin(a),.85))
    }, 128, 64), fabric, 0, .416, .145)
    part(new ParametricGeometry((u,v,p) => {
      const t = (u-.5)*4.9
      const a = v*Math.PI*2
      const cap = Math.cos(Math.max(0, Math.abs(t)-2.03)/.42 * Math.PI/2)
      const rise = .53 + .47 * Math.cos(t)
      const width = .24 * cap * power(Math.cos(a), .82)
      const height = (.41 + rise*.245)*cap
      p.set((.788 + width)*Math.sin(t),
        .55 + rise*.195 + height*power(Math.sin(a), .83),
        -(.683 + width)*Math.cos(t) + .035)
    }, 188, 72), fabric)
  } else if (id === 'alto') {
    const walnut = wood()
    turned([[0,0],[.61,0],[.62,.03],[.616,.37],[.6,.75],[.56,1.07],[.49,1.38],[.44,1.59],[0,1.59]], walnut)
    cylinder(.85,.3,1.72,walnut)
  } else if (id === 'luma') {
    cylinder(.36,1,.5,wood())
    const glass = new T.MeshStandardMaterial({color: 0xffe4bf, emissive: 0xffbd71, emissiveIntensity: .42, roughness: .25})
    part(new T.SphereGeometry(1,96,48,0,Math.PI*2,0,Math.PI/2), glass,0,.96)
    cylinder(.998,.022,.96,glass)
  } else if (id === 'pia') {
    turned([[0,0],[.72,0],[.72,.02],[.58,.41],[.37,.84],[.34,.97],[.35,1.05],[.4,1.13],[.89,1.55],[.9,1.59],[.9,1.75],[0,1.75]], stone())
  } else if (id === 'dot') {
    const enamel = material(0x912b1b)
    enamel.roughness = .18
    cylinder(.43,1.4,.7,enamel,.13)
    cylinder(1.03,.66,1.7,enamel,.19)
    cylinder(1.015,.026,1.37,new T.MeshStandardMaterial({color: 0xffdfb4, emissive: 0xffc097}))
  } else if (id === 'orbit') {
    const walnut = wood()
    cylinder(1.18,.16,.58,walnut).scale.z = .63
    for (const [x,z] of [[-.73,-.07],[.73,-.07],[0,.37]]) {
      const leg = cylinder(.185,.5,.25,walnut)
      leg.position.set(x,.25,z)
    }
  } else if (id === 'arlo') {
    const oak = material(0xd6a878,'wood')
    cylinder(1.1,.1,1.34,oak)
    cylinder(.45,1.29,.645,oak)
    for (let i=0; i<56; i++) {
      const a = 2*Math.PI*i/56
      const flute = cylinder(.025,1.29,.645,oak)
      flute.position.set(.449*Math.cos(a),.645,.449*Math.sin(a))
    }
  } else if (id === 'hollow') {
    const points = [[0,0],[.32,0],[.32,.055]]
    for (let i=0; i<=30; i++) points.push([.32+i*.022,.055+.59*(i/30)**2.5])
    for (let i=30; i>=0; i--) points.push([.92*i/30,.12+.525*(i/30)**3.8])
    turned(points, wood())
  } else if (id === 'terra') {
    const profile = new T.SplineCurve([[0,0],[.54,0],[.66,.13],[.85,.74],[.8,1.18],[.57,1.53],[.3,1.69],[.34,1.82],[.27,1.83],[.25,1.7],[.54,1.48],[.74,1.14],[.77,.71],[.54,.13],[0,.09]].map(a => new T.Vector2(...a)))
    part(new T.LatheGeometry(profile.getPoints(100),96),stone())
  }
  return group
}
