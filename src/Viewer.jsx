import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createModel } from './models'
import { photo } from './catalog'

export default function Viewer({ product }) {
  const container = useRef(null)
  const action = useRef(null)
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    const node = container.current
    let renderer
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setFallback(true)
      return
    }
    const canvas = renderer.domElement
    node.appendChild(canvas)
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    const scene = new T.Scene()
    const camera = new T.PerspectiveCamera(34,1,.1,40)
    const model = createModel(product.id)
    const bounds = new T.Box3().setFromObject(model)
    const size = bounds.getSize(new T.Vector3())
    const center = bounds.getCenter(new T.Vector3())
    model.position.sub(center)
    scene.add(model)
    const dimension = Math.max(size.x,size.y,size.z)
    camera.position.set(1.36, .75, 2.9).normalize().multiplyScalar(dimension * 2.23)

    const ground = new T.Mesh(new T.PlaneGeometry(30,30), new T.ShadowMaterial({opacity: .14, color: 0x463220}))
    ground.rotation.x = -Math.PI/2
    ground.position.y = -size.y/2 - .002
    ground.receiveShadow = true
    scene.add(ground, new T.HemisphereLight(0xfffaf7,0xffe3c4,.95))
    const sun = new T.DirectionalLight(0xfff6e8,3.65)
    sun.position.set(-3,5,3)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024,1024)
    sun.shadow.normalBias = .014
    sun.shadow.radius = 4
    const rim = new T.DirectionalLight(0xfff8ee,2.25)
    rim.position.set(1,2,-3)
    scene.add(sun,rim)

    const controls = new OrbitControls(camera,canvas)
    controls.enablePan = false
    controls.maxPolarAngle = Math.PI*.493
    controls.minDistance = dimension*1.2
    controls.maxDistance = dimension*3.2
    controls.saveState()
    const render = () => renderer.render(scene,camera)
    controls.addEventListener('change',render)
    const resize = new ResizeObserver(() => {
      renderer.setSize(node.clientWidth,node.clientHeight)
      render()
    })
    resize.observe(node)
    action.current = command => {
      if (command === 'reset') controls.reset()
      if (command === 'in' || command === 'out') camera.position.multiplyScalar(command === 'in' ? .85 : 1.15)
      if (command === 'ArrowLeft' || command === 'ArrowRight')
        camera.position.applyAxisAngle(new T.Vector3(0,1,0), command === 'ArrowLeft' ? -.24 : .24)
      controls.update()
    }
    return () => {
      resize.disconnect()
      controls.dispose()
      scene.traverse(child => {
        child.geometry?.dispose()
        child.material?.map?.dispose()
        child.material?.dispose()
      })
      sun.shadow.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [product.id])

  if (fallback) return <div className="relative">
    <img alt={product.name} src={photo(product.id)} />
    <p className="absolute bottom-4 left-4 text-sm">3D preview requires WebGL 2.</p>
  </div>

  return <>
    <div ref={container} tabIndex={0} aria-label={'3D preview of ' + product.name + '. Use left and right arrows to rotate.'}
      onKeyDown={e => action.current?.(e.key)} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
    <div className="absolute top-3 right-3 flex flex-col bg-paper rounded-full">
      <button className="icon-btn" aria-label="Zoom in" onClick={() => action.current?.('in')}><Plus size={18} /></button>
      <button className="icon-btn" aria-label="Zoom out" onClick={() => action.current?.('out')}><Minus size={18} /></button>
      <button className="icon-btn" aria-label="Reset view" onClick={() => action.current?.('reset')}><RotateCcw size={17} /></button>
    </div>
    <p className="absolute bottom-4 text-xs text-muted pointer-events-none">3D preview · Drag to rotate</p>
  </>
}
