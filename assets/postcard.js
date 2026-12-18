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
    note.parentElement.classList.add("active")
    note.textContent = s
    messageTimer = setTimeout(() => { note.textContent = hint; note.parentElement.classList.remove("active") }, 3500)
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
    const state = {...initial, el, img:el.firstElementChild, angle:0, size:initial.width}
    const bounds = el.querySelector('.bounds')
    const grip = (id, title, path) => {
      const target = document.createElement('span')
      target.setAttribute('aria-hidden', 'true')
      target.dataset.grip = id
      target.title = title
      target.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
      bounds.append(target)
    }
    grip('turn',text('旋转 · Shift 吸附到 15°','Rotate · Shift snaps to 15°'),'M16 8a6.4 6.4 0 1 0-.9 6.2M16 3v5h-5')
    grip('scale',text('等比缩放','Resize'),'M4 4l12 12M10 4H4v6M16 10v6h-6')
    el.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown [ ] - = Home')
    function move(x, y, size = state.size, angle = state.angle) {
      const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle))
      const spanX = c + s/state.ratio, spanY = (s + c/state.ratio)*16/9
      state.size = clip(size, .14, 1)
      state.limit = Math.min(.986/spanX, .976/spanY)
      state.width = Math.min(state.size, state.limit)
      const hw = state.width*spanX/2, hh = state.width*spanY/2
      state.x = clip(x, hw, 1-hw)
      state.y = clip(y, hh, 1-hh)
      state.angle = angle
      el.style.setProperty('--x', state.x*100+'%')
      el.style.setProperty('--y', state.y*100+'%')
      el.style.setProperty('--w', state.width*100+'%')
      el.style.setProperty('--turn', angle+'rad')
    }
    let start
    function restore(){
      if (start) move(start.x, start.y, start.size, start.angle)
      el.classList.remove('hold')
      start = null
    }
    el.addEventListener('pointerdown',event => {
      if (event.button !== 0 || !event.isPrimary || start) return
      const {a,b} = new DOMMatrix(getComputedStyle(get('.proof')).transform)
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width/2, cy = rect.top + rect.height/2
      const dx = event.clientX-cx, dy = event.clientY-cy
      start = {a,b,cx,cy,dx,dy,px:event.clientX,py:event.clientY,x:state.x,y:state.y,
        angle:state.angle,width:state.width,size:state.size,id:event.pointerId,op:event.target.closest('[data-grip]')?.dataset.grip}
      el.focus({preventScroll:true})
      el.setPointerCapture(event.pointerId)
      el.classList.add('hold')
    })
    el.addEventListener('pointermove',event => {
      if (!start || event.pointerId !== start.id) return
      const dx = event.clientX-start.cx, dy = event.clientY-start.cy
      if (start.op==='turn') {
        const angle = start.angle + Math.atan2(dy,dx) - Math.atan2(start.dy,start.dx)
        const step = Math.PI/12
        move(start.x,start.y,start.size,event.shiftKey ? Math.round(angle/step)*step : angle)
      } else if (start.op==='scale') {
        const ratio = Math.hypot(dx,dy)/Math.max(1,Math.hypot(start.dx,start.dy))
        move(start.x, start.y, start.width*ratio)
      } else {
        const x=event.clientX-start.px, y=event.clientY-start.py
        move(start.x+(x*start.a+y*start.b)/area.clientWidth,start.y+(y*start.a-x*start.b)/area.clientHeight)
      }
    })
    el.addEventListener('pointercancel', restore)
    el.addEventListener('lostpointercapture',()=>{el.classList.remove('hold');start=null})
    el.addEventListener('keydown',event => {
      if (event.ctrlKey || event.altKey || event.metaKey) return
      if (event.key === 'Escape') { restore(); el.blur(); return }
      const step = event.shiftKey ? .05 : .0125
      const d = {ArrowLeft:[-step,0], ArrowRight:[step,0], ArrowUp:[0,-step], ArrowDown:[0,step]}[event.key]
      if (Array.isArray(d)) move(state.x+d[0],state.y+d[1])
      else if (event.key==='Home') move(initial.x,initial.y,el===bird.el ? prints[nextPose][1] : initial.width,0)
      else if (['-', '+', '='].includes(event.key)) move(state.x,state.y,state.width*(event.key==='-' ? .9 : 1.1))
      else if (['[', ']'].includes(event.key)) move(state.x,state.y,state.size,state.angle+(event.key==='[' ? -1 : 1)*Math.PI/12)
      else return
      event.preventDefault()
    })
    return Object.assign(state, {move, initial})
  })
  // Use the same transform and bounds as dragging. The destination is the
  // visitor's own layout, including on replay. A grab takes the current pose.
  let destination
  const scene = root.closest('.art-space')
  scene.addEventListener('position-puffin', ({detail:remaining})=>{
    if (!destination) {
      const {x,y,size,angle}=bird
      destination={x,y,size,angle}
    }
    const {x,y,size,angle}=destination
    bird.move(x-.14*remaining,y+.1*remaining,size*(1-.24*remaining),angle)
    if (remaining===0) destination=null
  })
  scene.addEventListener('keep-puffin',()=>{destination=null})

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
      return true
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
    const [src,width,ratio] = prints[i]
    return load(bird.img,src,()=>{
      nextPose=i
      bird.ratio=ratio
      bird.el.style.setProperty('--ar',String(ratio))
      bird.move(bird.x,bird.y,width)
      motion(bird.img,[{transform:'translateY(5%) scale(.9)'},{transform:'none'}])
    })
  }
  const desk = document.querySelector('#workspace')
  const part = selector => desk.querySelector(selector)
  const artist = part('.art-space')
  const undo = part('[data-undo]')
  const follow = [...desk.querySelectorAll('[data-request]')]
  const brief = part('.brief')
  const reply = part('.reply p')
  const [actor, coast] = desk.querySelectorAll('.inputs img')
  const initial = {question:brief.textContent,answer:reply.textContent}
  const history = []
  const sunset = [
    text('只把晴天换成落日','Change just the sky to sunset'),
    text('再试一版星空','Try a starry night'),
    text('切回晴天，保留构图','Bring back daylight')
  ]
  const directions = [
    text('让海鹦贴着海面飞','Fly closer to the waves'),
    text('换个俯冲的动作','Try a dive'),
    text('飞高一点，迎风展翅','Fly higher with wings spread')
  ]
  function snapshotEdit() {
    return {question:brief.textContent,answer:reply.textContent,
      scene:skies.findIndex(b=>b.dataset.sky===area.dataset.scene),pose:nextPose,
      layers:objects.map(({x,y,size,angle,width})=>({x,y,size,angle,width}))}
  }
  function record(step=snapshotEdit()) {
    history.push(step)
    if (history.length>16) history.shift()
    undo.hidden=false
  }
  function captions(question,answer,task) {
    const prior=part('.prior')
    const recent=history.slice(-1).map(entry=>entry.question)
    prior.hidden=!recent.length
    prior.replaceChildren(...recent.slice(-2).map(q=>{
      const li=document.createElement('li')
      li.textContent=q
      return li
    }))
    brief.textContent=question
    reply.textContent=answer
    const selected = skies.find(btn=>btn.dataset.sky===area.dataset.scene)
    desk.dispatchEvent(new CustomEvent('postcard-edit',{detail:{
      task, actor:text('海鹦阿岚','Puffin'), sky:selected.getAttribute('aria-label'),
      fromSky:skies[history.at(-1)?.scene]?.getAttribute('aria-label'),
      fromPose:text(['展翅','滑翔','俯冲'],['Soar','Glide','Dive'])[history.at(-1)?.pose],
      pose:text(['展翅','滑翔','俯冲'],['Soar','Glide','Dive'])[nextPose],
      fromSize:Math.round((history.at(-1)?.layers[1].width ?? bird.width)*100)+'%',
      size:Math.round(bird.width*100)+'%'
    }}))
    for(const el of [brief, reply]) motion(el,[{opacity:.28,transform:'translateY(4px)'},{opacity:1,transform:'none'}])
  }
  function canEnlarge() { return bird.width < Math.min(.68,(bird.limit ?? 1)*.95) }
  function display() {
    const skyIndex=skies.findIndex(b=>b.dataset.sky===area.dataset.scene)
    artist.dataset.swatch=area.dataset.scene
    actor.src=bird.img.src
    coast.src=skies[skyIndex].firstElementChild.src
    follow[0].querySelector('span').textContent=sunset[skyIndex]
    follow[1].querySelector('span').textContent=directions[nextPose]
    follow[0].dataset.short=text(['换落日','换星空','换晴天'],['Sunset','Night','Daylight'])[skyIndex]
    follow[1].dataset.short=text(['贴海飞','俯冲','展翅'],['Glide','Dive','Soar'])[nextPose]
    const widen = canEnlarge()
    follow[2].querySelector('span').textContent=widen ? text('只放大海鹦，保留题字','Enlarge the puffin, keep the title') : text('缩小海鹦，多留些天空','Shrink the puffin, show more sky')
    follow[2].dataset.short=widen ? text('放大海鹦','Enlarge') : text('缩小海鹦','Shrink')
    undo.hidden=!history.length
  }
  async function revise(task) {
    if(desk.hasAttribute('aria-busy')) return
    desk.setAttribute('aria-busy','true')
    const actions = [...follow,...skies,poses,undo,get('[data-reset]'),save]
    for (const el of actions) el.setAttribute('aria-disabled','true')
    const original=document.activeElement
    try {
      await task()
      display()
    } finally {
      for (const el of actions) el.removeAttribute('aria-disabled')
      desk.removeAttribute('aria-busy')
      if (original===undo && undo.hidden) follow[0].focus({preventScroll:true})
    }
  }
  for (const button of follow) button.addEventListener('demo-apply',()=>revise(async()=>{
    const question=button.textContent.trim()
    const request=button.dataset.request
    record()
    if (request==='scale') {
      const widen = canEnlarge()
      const before = Math.round(bird.width*100)
      bird.move(bird.x,bird.y,widen ? .73 : Math.min(.42,bird.width*.72),bird.angle)
      const after = Math.round(bird.width*100)
      captions(question,text('海鹦占画面的宽度从 '+before+'% 调到 '+after+'%。背景和题字保持原样。',
        'The puffin now spans '+after+'% of the image. The sky and lettering are untouched.'),request)
    } else if (request==='sky') {
      const next=(history.at(-1).scene+1)%skies.length
      if (!await sky(skies[next])) return void history.pop()
      captions(question,[
        text('换回了晴空，保留了你调整过的位置和大小。','Daylight is back. Your layout stays in place.'),
        text('换好了落日背景。海鹦和云还在原来的位置。','The sun is setting. The puffin and cloud stayed exactly where they were.'),
        text('换成了星空。可以撤销，回到上一版。','It’s night now. Undo to bring the sunset back.')
      ][next],request)
    } else {
      const next=(nextPose+1)%prints.length
      if (!await pose(next)) return void history.pop()
      bird.move(...[[.61,.42,.55],[.61,.678,.434],[.62,.52,.36]][next],0)
      captions(question,[
        text('它飞高了。用的还是原来那片天空。','Wings out, flying high. Same sky.'),
        text('换了滑翔的动作，降低了飞行高度。背景没变。','The puffin is gliding just above the waves. I kept the background.'),
        text('换成俯冲的动作，给下方多留了一点空间。','The puffin is diving now, with room below for the swoop.')
      ][next],request)
    }
  }))
  undo.onclick=()=>revise(async()=>{
    const saved=history.at(-1)
    if (!saved) return
    const ok = saved.scene!==skies.findIndex(b=>b.dataset.sky===area.dataset.scene) ? await sky(skies[saved.scene]) :
      saved.pose!==nextPose ? await pose(saved.pose) : true
    if (!ok) return
    saved.layers.forEach(({x,y,size,angle},i)=>objects[i].move(x,y,size,angle))
    history.pop()
    captions(saved.question,saved.answer)
  })
  for (const btn of skies) btn.onclick=()=>revise(async()=>{
    if (btn.dataset.sky===area.dataset.scene) return
    record()
    if (!await sky(btn)) return void history.pop()
    captions(text('只换背景','Change the backdrop'),text('已手动选择','You picked ') + btn.getAttribute('aria-label') + text('，其他图层保持原样。','. Other layers are unchanged.'))
  })
  poses.onclick=()=>revise(async()=>{
    record()
    if (!await pose((nextPose+1)%prints.length)) return void history.pop()
    captions(text('换一个动作','Change the pose'),text('已换用另一个姿势。可以直接拖动海鹦调整位置。','Pose changed. Drag the puffin to position it.'))
  })
  get('[data-reset]').onclick=()=>revise(async()=>{
    if (!await sky(skies[0]) || !await pose(0)) return
    for(const s of objects) s.move(s.initial.x,s.initial.y,s.initial.width,0)
    history.length=0
    captions(initial.question,initial.answer)
  })

  area.addEventListener('lostpointercapture', display)
  area.addEventListener('keydown', display)
  const typeReady = document.fonts.load('600 21px Space').catch(()=>[])
  display()
  function getImage(src) {
    const copy=new Image()
    copy.src=src
    return copy.decode().then(()=>copy)
  }
  async function snapshot() {
    // Freeze the URLs and transforms before loading any optional dependencies.
    const items=objects.map(s=>({...s}))
    const [sky,...layers]=await Promise.all([back,...items.map(s=>s.img)].map(img=>getImage(img.src)))
    items.forEach((item,i)=>{item.img=layers[i]})
    await typeReady
    return {sky,items}
  }
  function downloadBlob(blob,name) {
    const a=document.createElement('a')
    a.download=name
    a.href=URL.createObjectURL(blob)
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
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
      const c = Math.abs(Math.cos(item.angle)), s = Math.abs(Math.sin(item.angle))
      const rw = Math.ceil(w*c+h*s), rh = Math.ceil(w*s+h*c)
      const x = Math.round(item.x*1600-rw/2), y = Math.round(item.y*900-rh/2)
      const label = item.el === bird.el ? text('海鹦阿岚','Puffin') : text('云朵','Cloud')
      layer(label,32+x,32+y,rw,rh,ctx => {
        ctx.translate(rw/2,rh/2)
        ctx.rotate(item.angle)
        ctx.drawImage(item.img,-w/2,-h/2,w,h)
      })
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

  async function saveCard(format,notify=say) {
    if (notify===say) setOpen(false,true)
    exporting = save.disabled = true
    const scene = area.dataset.scene
    const isPSD = format === 'psd'
    notify(text('正在准备文件…','Preparing your file…'))
    try {
      const {sky,items} = await snapshot()
      const writer = isPSD ? await import(formats.dataset.writer) : null
      await typeReady
      const doc = compose(sky, items)
      const blob = writer
        ? new Blob([writer.encode(doc)], {type:'image/vnd.adobe.photoshop'})
        : await new Promise(done => doc.canvas.toBlob(done,'image/png'))
      downloadBlob(blob,'Sky-Post-'+scene+'.'+format)
      notify(isPSD
        ? text('PSD 已导出，打开后可继续编辑 7 个图层。','PSD exported · 7 separate layers')
        : text('明信片已导出 · PNG 1664 × 1080','Postcard exported · PNG 1664 × 1080'))
    } catch {
      notify(text('暂时无法导出，请稍后重试。','Could not export yet. Please try again.'))
    } finally {
      exporting = false
      save.disabled = requests.size>0
    }
  }
  for (const option of formats.querySelectorAll('[data-format]')) option.onclick = () => saveCard(option.dataset.format)
})()
