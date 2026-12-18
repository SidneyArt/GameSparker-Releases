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
  let viewer, request, source, fallback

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
      const [factory, T, data] = await Promise.all([
        import(dialog.dataset.viewer),
        import(dialog.dataset.engine),
        fetch(button.dataset.file, {signal}).then(r => {
          if (!r.ok) throw Error(String(r.status))
          return r.arrayBuffer()
        })
      ])
      if (signal.aborted) return
      viewer ??= factory.createViewer(T, canvas, reset)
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
