// Both the full-screen inspector and the asset shelf frame the actual GLB bounds.
export function createViewer(T, canvas, reset, inline = false) {
  let wireMaterial
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(32, 1, .002, 200)
  const renderer = new T.WebGLRenderer({canvas, antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.setClearColor(0xf5f3ee)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const env = new T.RoomEnvironment()
  const bake = new T.PMREMGenerator(renderer)
  scene.environment = bake.fromScene(env, .03).texture
  scene.environmentIntensity = .64
  env.dispose()
  bake.dispose()
  const key = new T.DirectionalLight(0xfff1df, 1.55)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -.0003
  key.shadow.radius = 11
  const base = new T.Mesh(new T.PlaneGeometry(20,20), new T.ShadowMaterial({color:0x2d2924,opacity:.14}))
  base.rotation.x = -Math.PI/2
  base.receiveShadow = true
  const edge = new T.DirectionalLight(0xfff9e4, 1.05)
  edge.position.set(4, 3, -4)
  scene.add(key, base, edge, new T.HemisphereLight(0xfffaff,0xffedd4,.3))
  const controls = new T.OrbitControls(camera, canvas)
  controls.enablePan = false
  if (inline) {
    controls.enableZoom = false
    canvas.style.touchAction = 'pan-y'
  }
  controls.rotateSpeed = .68
  let model, radius, frame, intro
  function render() {
    if (!model || frame || canvas.hidden) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (!model || canvas.hidden) return
      renderer.render(scene, camera)
      canvas.dataset.ready = 'true'
    })
  }
  function size() {
    const {clientWidth:w, clientHeight:h} = canvas
    if (!w || !h) return
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    render()
  }
  const stop = () => cancelAnimationFrame(intro)
  const pose = turn => {
    if (!model) return
    size()
    const distance = radius * .96 / Math.sin(Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.min(camera.aspect, 1)))
    camera.position.set(.8, .59, 1.1).setLength(distance)
    camera.position.applyAxisAngle(new T.Vector3(0,1,0), turn)
    camera.near = distance/1000
    camera.far = distance*50
    camera.updateProjectionMatrix()
    controls.maxDistance = distance*3
    controls.minDistance = distance*.24
    controls.update()
    render()
  }
  reset.onclick = () => { stop(); pose(0) }
  const observer = new ResizeObserver(size)
  observer.observe(canvas)
  controls.addEventListener('change', render)
  controls.addEventListener('start', stop)
  canvas.onkeydown = event => {
    if (!model || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key)) return
    event.preventDefault()
    stop()
    if (event.key === 'Home') return pose(0)
    const polar = new T.Spherical().setFromVector3(camera.position)
    polar.theta += ({ArrowLeft:-1,ArrowRight:1}[event.key] || 0)*.18
    polar.phi += ({ArrowUp:-1,ArrowDown:1}[event.key] || 0)*.1
    camera.position.setFromSpherical(polar.makeSafe())
    controls.update()
  }
  function dispose(root) {
    root.traverse(part => {
      if (!part.isMesh) return
      part.geometry.dispose()
      for (const material of [part.material].flat()) {
        for (const map of Object.values(material)) {
          if (!map?.isTexture) continue
          map.image?.close?.()
          map.dispose()
        }
        material.dispose()
      }
    })
  }
  return {
    setMode(wire) {
      if (!model) return
      if (wire && !wireMaterial) {
        model.traverse(part => {
          if (!part.isMesh || wireMaterial) return
          // One neutral material leaves the model's maps and surface properties intact.
          const baseMaterial = [part.material].flat()[0]
          wireMaterial = new baseMaterial.constructor({
            wireframe:true, color:0x324870, transparent:true, opacity:.68
          })
        })
      }
      scene.overrideMaterial = wire ? wireMaterial : null
      base.visible = !wire
      render()
    },
    triangles() {
      let count = 0
      model?.traverse(part => {
        if (part.isMesh) count += (part.geometry.index || part.geometry.attributes.position).count/3
      })
      return count
    },
    release() {
      scene.overrideMaterial = null
      base.visible = true
      stop()
      if (model) {
        scene.remove(model)
        dispose(model)
        model = null
        renderer.renderLists.dispose()
      }
      delete canvas.dataset.ready
    },
    async show(data, signal) {
      const {scene:asset} = await new T.GLTFLoader().parseAsync(data, '')
      if (signal.aborted) return dispose(asset)
      const bounds = new T.Box3().setFromObject(asset, true)
      const center = bounds.getCenter(new T.Vector3())
      radius = bounds.getSize(new T.Vector3()).length()/2
      model = asset
      asset.position.sub(center)
      scene.add(asset)
      base.position.y = bounds.min.y - center.y - .0015*radius
      base.scale.setScalar(radius)
      key.position.set(-1.7, 6, 2.1).setLength(6*radius)
      const r = radius*1.4
      Object.assign(key.shadow.camera, {left:-r, right:r, top:r, bottom:-r, near:radius*.2, far:radius*10})
      key.shadow.camera.updateProjectionMatrix()
      model.traverse(part => { if (part.isMesh) part.castShadow = true })
      renderer.shadowMap.needsUpdate = true
      size()
      const start = performance.now()
      function settle(now) {
        const k = Math.max(0, 1 - (now - start)/680)
        pose(-.39*k*k*k)
        if (k) intro = requestAnimationFrame(settle)
      }
      if (motion.matches) pose(0)
      else settle(start)
    }
  }
}
