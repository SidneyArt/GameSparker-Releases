/* A single viewer for the independent studio assets. Load WebGL only on request. */
(() => {
  'use strict'
  const dialog = document.querySelector('#prop')
  const canvas = dialog.querySelector('canvas')
  const picture = dialog.querySelector('img')
  const message = dialog.querySelector('.model-foot p')
  const loading = dialog.querySelector('[role=status]')
  const reset = dialog.querySelector('.return')
  const download = dialog.querySelector('[download]')
  const defaultCaption = picture.alt
  const modes = [...dialog.querySelectorAll('[data-seen]')]
  const zh = document.documentElement.lang === 'zh-CN'
  const t = (cn, en) => zh ? cn : en
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let viewer, request, source, fallback

  function create(T) {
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
      release() {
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
  function mode(plan) {
    modes.forEach(btn => btn.setAttribute('aria-pressed', String(plan === (btn.dataset.seen === 'plan'))))
    canvas.hidden = reset.hidden = plan
    loading.hidden = plan
    picture.hidden = !plan
    if (plan && !picture.getAttribute('src')) picture.src = source.dataset.view
    message.textContent = plan ? (fallback || picture.alt) : t('拖动旋转，滚轮或双指缩放','Drag to orbit, scroll or pinch to zoom')
  }
  modes.forEach(button => button.onclick = () => mode(button.dataset.seen === 'plan'))
  function release() {
    request?.abort()
    viewer?.release()
    picture.removeAttribute('src')
    canvas.style.visibility = 'hidden'
    source = null
  }
  dialog.querySelector('.exit').onclick = () => dialog.close()
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close()
  })
  dialog.addEventListener('close', () => { if (!dialog.open) release() })
  for (const button of document.querySelectorAll('[data-object]')) button.onclick = async () => {
    release()
    source = button
    fallback = ''
    picture.alt = button.dataset.illustration || defaultCaption
    modes[1].textContent = button.dataset.illustration ? t('效果图','Render') : t('三视图','Three views')
    request = new AbortController()
    const {signal} = request
    dialog.querySelector('strong').textContent = button.querySelector('span').textContent
    download.href = button.dataset.file
    download.download = `SparkCrate-${button.dataset.object}.glb`
    loading.textContent = t('正在打开模型…', 'Loading model…')
    modes[0].disabled = false
    reset.disabled = true
    mode(false)
    dialog.showModal()
    try {
      const [T, data] = await Promise.all([
        import(dialog.dataset.engine),
        fetch(button.dataset.file, {signal}).then(r => {
          if (!r.ok) throw Error(String(r.status))
          return r.arrayBuffer()
        })
      ])
      if (signal.aborted) return
      viewer ??= create(T)
      await viewer.show(data, signal)
      if (signal.aborted) return
      loading.textContent = ''
      reset.disabled = false
      canvas.style.visibility = ''
    } catch {
      if (signal.aborted) return
      fallback = t('暂时无法显示 3D，已切换到图片','3D unavailable. Showing an image.')
      modes[0].disabled = true
      mode(true)
    }
  }
})()
