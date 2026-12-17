/* A self-contained remix of the Sky Post source layers. Only read same-origin assets.
   Positions stay in artboard space across layout changes. No file leaves the browser. */
(() => {
  const root = document.querySelector('.maker')
  const get = s => root.querySelector(s)
  const zh = document.documentElement.lang === 'zh-CN'
  const text = (cn, en) => zh ? cn : en
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const note = get('.maker-note span')
  const hint = note.textContent
  let messageTimer
  function say(s) {
    clearTimeout(messageTimer)
    note.textContent = s
    messageTimer = setTimeout(() => { note.textContent = hint }, 3500)
  }
  const area = get('.print-area')
  const back = get('.panorama')
  const skies = [...get('.skies').children]
  const poses = get('[data-pose]')
  const save = get('[data-print]')
  const motion = (el, frames) => {
    if (!reduce.matches) el.animate(frames, {duration:385,easing:'cubic-bezier(.22,.81,.3,1)'})
  }
  const clip = (n,min,max) => Math.max(min, Math.min(n,max))
  const objects = [...root.querySelectorAll('.sprite')].map(el => {
    const prop = name => parseFloat(getComputedStyle(el).getPropertyValue('--'+name)) / 100
    const initial = {x:prop('x'),y:prop('y'),width:prop('w'),ratio:prop('ar')*100 || 1.5}
    const state = {...initial, el, img:el.firstElementChild}
    function move(x, y) {
      const w = state.width / 2
      const h = w * 16 / (9 * state.ratio)
      state.x = clip(x,w,1-w)
      state.y = clip(y,h,1-h)
      el.style.setProperty('--x',state.x*100+'%')
      el.style.setProperty('--y',state.y*100+'%')
    }
    let start
    el.addEventListener('pointerdown',event => {
      if (event.button !== 0 || !event.isPrimary) return
      const {a,b} = new DOMMatrix(getComputedStyle(get('.proof')).transform)
      start = {a,b,px:event.clientX,py:event.clientY,x:state.x,y:state.y,id:event.pointerId}
      el.setPointerCapture(event.pointerId)
      el.classList.add('hold')
    })
    el.addEventListener('pointermove',event => {
      if (!start || event.pointerId !== start.id) return
      const dx = event.clientX - start.px
      const dy = event.clientY - start.py
      move(start.x+(dx*start.a+dy*start.b)/area.clientWidth,start.y+(dy*start.a-dx*start.b)/area.clientHeight)
    })
    el.addEventListener('lostpointercapture',()=>{el.classList.remove('hold'); start = null})
    el.addEventListener('keydown',event => {
      const step = event.shiftKey ? .05 : .0125
      const dirs = {ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}
      if (event.key === 'Home') { event.preventDefault();move(initial.x,initial.y);return }
      const dir = dirs[event.key]
      if (!Array.isArray(dir)) return
      event.preventDefault()
      move(state.x+dir[0],state.y+dir[1])
    })
    return Object.assign(state,{move,initial})
  })
  const bird = objects[1]
  const prints = [[bird.img.src,.64,1.5],[poses.dataset.src,.55,382/264],[poses.dataset.other,.365,322/368]]
  let nextPose = 0
  const requests = new Map()
  let exporting = false
  async function load(img, src, apply) {
    const token = Symbol()
    requests.set(img,token)
    save.disabled = true
    try {
      const next = new Image()
      next.src = src
      await next.decode()
      if (requests.get(img)!==token) return
      img.src = src
      apply()
    } catch {
      if (requests.get(img)===token) say(text('图片加载失败，请重试。','Image unavailable. Please try again.'))
    } finally {
      if (requests.get(img)===token) requests.delete(img)
      save.disabled = exporting || requests.size>0
    }
  }
  function sky(btn) {
    return load(back,btn.dataset.src,()=>{
      for(const b of skies) b.setAttribute('aria-pressed',String(btn===b))
      area.dataset.scene=btn.dataset.sky
      back.alt = btn.getAttribute('aria-label')
      motion(back,[{opacity:.65,transform:'scale(1.04)'},{opacity:1,transform:'none'}])
    })
  }
  function pose(i) {
    nextPose = i
    const [src,width,ratio] = prints[i]
    return load(bird.img,src,()=>{
      bird.width=width
      bird.ratio=ratio
      bird.el.style.setProperty('--w',width*100+'%')
      bird.el.style.setProperty('--ar',String(ratio))
      bird.move(bird.x,bird.y)
      motion(bird.img,[{transform:'translateY(5%) scale(.9)'},{transform:'none'}])
    })
  }
  for (const btn of skies) btn.addEventListener('click',()=>sky(btn))
  poses.addEventListener('click',()=>pose((nextPose+1)%prints.length))
  get('[data-reset]').addEventListener('click',()=>{
    for (const s of objects) s.move(s.initial.x,s.initial.y)
    sky(skies[0]);pose(0)
  })
  const formats = get('#formats')
  function setOpen(open, focus = false) {
    formats.hidden = !open
    save.setAttribute('aria-expanded', String(open))
    if (focus) (open ? formats.querySelector('button') : save).focus({preventScroll:true})
  }
  save.onclick = () => setOpen(formats.hidden, true)
  formats.addEventListener('keydown', e => {
    if (!['ArrowUp','ArrowDown','Escape'].includes(e.key)) return
    e.preventDefault()
    if (e.key === 'Escape') return setOpen(false, true)
    const list = [...formats.querySelectorAll('button')]
    const next = list.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)
    list[(next + list.length) % list.length].focus()
  })
  function dismiss(e) {
    if (!formats.hidden && !formats.contains(e.target) && !save.contains(e.target)) setOpen(false)
  }
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('focusin', dismiss)

  // Render the raster layers once. The PSD uses the same composition as the print.
  function compose(background, items) {
    const width = 1664, height = 1080
    const children = []
    function surface(w,h) {
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      return context
    }
    const print = surface(width,height)
    function layer(name,left,top,w,h,draw) {
      const ctx = surface(w,h)
      draw(ctx)
      children.push({ name, left, top, canvas:ctx.canvas })
      print.drawImage(ctx.canvas, left, top)
    }
    layer(text('纸张','Paper'),0,0,width,height,ctx => {
      ctx.fillStyle = '#fffefa'
      ctx.fillRect(0,0,width,height)
    })
    layer(text('海岛与天空','Island and sky'),32,32,1600,900,ctx => {
      const scale = Math.max(1600/background.naturalWidth,900/background.naturalHeight)
      const w = background.naturalWidth*scale, h = background.naturalHeight*scale
      ctx.drawImage(background, (1600-w)/2, (900-h)/2, w, h)
    })
    for (const item of items) {
      const w = Math.round(item.width*1600), h = Math.round(w/item.ratio)
      const x = Math.round(item.x*1600-w/2), y = Math.round(item.y*900-h/2)
      const label = item.el === bird.el ? text('海鹦阿岚','Puffin') : text('云朵','Cloud')
      layer(label,32+x,32+y,w,h,ctx => ctx.drawImage(item.img,0,0,w,h))
    }
    layer(text('题字','Lettering'),42,943,952,92,ctx => {
      ctx.fillStyle = '#172a46'
      ctx.font = 'italic 700 66px Georgia,serif'
      ctx.fillText('Sky Post',4,76)
      const start = Math.round(ctx.measureText('Sky Post').width) + 44
      ctx.font = '600 21px Space, sans-serif'
      ctx.fillText('W I N D B E L L   I S L A N D',start,66)
    })
    layer(text('邮戳','Postmark'),1314,913,318,142,ctx => {
      ctx.translate(20,33)
      ctx.rotate(-.117)
      ctx.scale(2.26,2.26)
      ctx.fillStyle = ctx.strokeStyle = '#d45333'
      ctx.lineWidth = 1.3
      for (const c of get('.seal').children) {
        if (c.localName === 'circle') {
          ctx.beginPath()
          ctx.arc(28,24,c.r.baseVal.value,0,Math.PI*2)
          ctx.stroke()
        } else {
          const path = new Path2D(c.getAttribute('d'))
          if (c.hasAttribute('fill')) ctx.fill(path)
          else ctx.stroke(path)
        }
      }
    })
    layer(text('航空信封边纹','Airmail border'),32,1040,1600,18,ctx => {
      for (let x=0; x<1600-34; x+=48) {
        ctx.fillStyle = x%96 ? '#42658f' : '#e16c54'
        ctx.fill(new Path2D(`M${x} 15l11-14h24l-11 14z`))
      }
    })
    return { width, height, children, canvas:print.canvas }
  }

  async function saveCard(format) {
    setOpen(false,true)
    exporting = save.disabled = true
    const scene = area.dataset.scene
    const items = objects.map(s => ({ ...s }))
    const isPSD = format === 'psd'
    say(text('正在准备文件…','Preparing your file…'))
    try {
      // Keep the snapshot independent of edits while the optional writer loads.
      const clone = async image => {
        const copy = new Image()
        copy.src = image.src
        await copy.decode()
        return copy
      }
      const [sky, ...art] = await Promise.all([back, ...items.map(s => s.img)].map(clone))
      items.forEach((item, i) => { item.img = art[i] })
      const writer = isPSD ? await import(formats.dataset.writer) : null
      const doc = compose(sky, items)
      const blob = writer
        ? new Blob([writer.encode(doc)], {type:'image/vnd.adobe.photoshop'})
        : await new Promise(done => doc.canvas.toBlob(done,'image/png'))
      const a = document.createElement('a')
      a.download = `Sky-Post-${scene}.${format}`
      a.href = URL.createObjectURL(blob)
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      say(isPSD
        ? text('PSD 已导出，打开后可继续编辑 7 个图层。','PSD exported · 7 separate layers')
        : text('明信片已导出 · PNG 1664 × 1080','Postcard exported · PNG 1664 × 1080'))
    } catch {
      say(text('暂时无法导出，请稍后重试。','Could not export yet. Please try again.'))
    } finally {
      exporting = false
      save.disabled = requests.size>0
    }
  }
  for (const option of formats.querySelectorAll('[data-format]')) option.onclick = () => saveCard(option.dataset.format)
})()
