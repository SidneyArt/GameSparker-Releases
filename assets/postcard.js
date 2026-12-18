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
      state.width = Math.min(state.size, .986/spanX, .976/spanY)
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
  scene.addEventListener('keep-puffin',()=>{destination=null;syncRelay()})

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
  // Keep the playable result independent of the rest of the site. This same
  // function and the selected artwork are embedded in the offline download.
  function playMail(canvas, status, art, chinese, {extra, breeze}) {
    const ctx = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const language = (a,b) => chinese ? a : b
    const signal = new AbortController()
    const on = (node, event, fn) => node.addEventListener(event, fn, { signal:signal.signal })
    let x, y, goalX, goalY, score, letters, frame, time, last, burst
    const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
    const total = extra ? 5 : 3
    const scale = Math.max(1280 / art[0].naturalWidth, 720 / art[0].naturalHeight)
    const width = art[0].naturalWidth * scale
    const height = art[0].naturalHeight * scale
    const h = Math.min(228,234*art[1].naturalHeight/art[1].naturalWidth)
    const w = h*art[1].naturalWidth/art[1].naturalHeight
    const travel = (u,v) => { goalX = clamp(u,w/2+10,1270-w/2); goalY = clamp(v,h/2+12,708-h/2) }
    canvas.dataset.goal = total
    canvas.dataset.wind = breeze ? 'on' : 'off'
    const progress = () => {
      canvas.dataset.score = score
      status.textContent = score===total
        ? language('信都收齐了！点画面或按空格再玩。','All letters collected! Click or press Space to play again.')
        : language('点信封或按方向键，让海鹦飞过去。','Tap a letter or steer with the arrow keys.') + '  ' + score + ' / ' + total
    }
    function reset() {
      time = 0
      last = 0
      score = 0
      burst = []
      const route = extra ? [[344,191],[463,501],[685,232],[889,508],[1100,237]] : [[435,217],[715,490],[1060,220]]
      letters = route.map(([u,v]) => ({u,v,baseX:u,baseY:v}))
      travel(175,393)
      x = goalX
      y = goalY
      progress()
      request()
    }
    let visible=true
    const observer = new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      if (visible) request()
    })
    observer.observe(canvas)
    function request() {
      if (visible && !frame && !document.hidden && !signal.signal.aborted) frame = requestAnimationFrame(draw)
    }
    function label(str,u,v,size,font='system-ui') {
      ctx.fillStyle='#fffaf0'
      ctx.textAlign='center'
      ctx.font='bold '+size+'px '+font
      ctx.fillText(str,u,v)
    }
    function draw(now) {
      frame = 0
      const dt = last ? Math.min(.04,(now-last)/1000) : 0
      last = now
      time += dt
      const dist = Math.hypot(goalX-x,goalY-y)
      const k = still || dist < .5 ? 1 : Math.min(1,dt*1240/dist)
      x += (goalX-x)*k
      y += (goalY-y)*k
      ctx.drawImage(art[0],(1280-width)/2,(720-height)/2,width,height)
      const bob = still ? 0 : Math.sin(time*3.2)*9
      for (const [i,l] of letters.entries()) {
        if (l.taken) continue
        if (breeze && !still) {
          l.u = l.baseX + Math.sin(time*1.8 + i*1.3)*57
          l.v = l.baseY + Math.cos(time*2.25 + i*1.8)*65
        }
        if (Math.hypot(x-l.u,y-l.v)<99) {
          l.taken = true
          ++score
          progress()
          if (!still) for (let n=0; n<14; n++) burst.push({x:l.u,y:l.v,a:n*Math.PI/7,born:time})
          continue
        }
        ctx.save()
        ctx.translate(l.u,l.v+bob*(i===1?-1:1))
        ctx.rotate(.16*(i===1?1:-1))
        ctx.fillStyle='#fff8de'
        ctx.shadowColor='#37240766'
        ctx.shadowBlur=12
        ctx.shadowOffsetY=7
        ctx.beginPath()
        ctx.roundRect(-65,-44,130,88,8)
        ctx.fill()
        ctx.shadowColor='transparent'
        ctx.strokeStyle='#c88d63'
        ctx.lineWidth=4
        ctx.beginPath()
        ctx.moveTo(-63,-40);ctx.lineTo(0,6);ctx.lineTo(63,-40);ctx.stroke()
        ctx.fillStyle='#e94e30'
        ctx.beginPath();ctx.arc(0,6,15,0,2*Math.PI);ctx.fill()
        ctx.restore()
      }
      ctx.save()
      ctx.translate(x,y+bob)
      if (!still) ctx.rotate(clamp((goalY-y)*.001,-.25,.25))
      ctx.drawImage(art[1],-w/2,-h/2,w,h)
      ctx.restore()
      burst = burst.filter(dot => time-dot.born < .48)
      for(const dot of burst) {
        const r = (time-dot.born)/.48
        ctx.fillStyle=r<.55?'#ffcf4e':'#fff2bf'
        ctx.beginPath()
        ctx.arc(dot.x+168*r*Math.cos(dot.a),dot.y+168*r*Math.sin(dot.a),9*(1-r),0,Math.PI*2)
        ctx.fill()
      }
      ctx.fillStyle='#112336d9'
      ctx.beginPath()
      ctx.roundRect(25,24,170,68,34)
      ctx.fill()
      label('✉  '+score+' / '+total,110,71,36)
      if(score===total) {
        ctx.fillStyle='#112336e8'
        ctx.beginPath();ctx.roundRect(295,280,690,165,32);ctx.fill()
        label(language('风铃岛来信，收到！','Mail collected!'),640,352,54)
        label(language('点击再玩','Play again'),640,409,35)
      }
      if ((!still && score < total) || burst.length || dist > .5) request()
    }
    on(canvas,'click',e=>{
      if (score===total) return reset()
      const rect = canvas.getBoundingClientRect()
      const u = (e.clientX-rect.left)/rect.width*1280
      const v = (e.clientY-rect.top)/rect.height*720
      const hit = letters.find(l=>!l.taken && Math.hypot(l.u-u,l.v-v)<90)
      travel(hit?.baseX ?? u,hit?.baseY ?? v)
      request()
    })
    on(canvas,'keydown',e=>{
      const delta = {ArrowUp:[0,-60],ArrowDown:[0,60],ArrowRight:[60,0],ArrowLeft:[-60,0]}[e.key]
      if (e.key===' '||e.key==='Enter') {
        e.preventDefault()
        if (score===total) return reset()
        const next=letters.find(l=>!l.taken)
        travel(next.baseX,next.baseY)
      } else if (delta) {
        e.preventDefault()
        travel(goalX+delta[0],goalY+delta[1])
      } else return
      request()
    })
    on(document,'visibilitychange',request)
    reset()
    return ()=>{observer.disconnect();signal.abort();cancelAnimationFrame(frame)}
  }


  // The presets and the hand controls share the very same artwork and exporter.
  const desk = document.querySelector('#workspace')
  const part = selector => desk.querySelector(selector)
  const artist = part('.art-space')
  const game = part('.playable')
  const board = part('.playable canvas')
  const file = part('.filename b')
  const filename = file.textContent
  const undo = part('[data-undo]')
  const follow = [...desk.querySelectorAll('[data-request]')]
  const brief = part('.brief')
  const reply = part('.reply p')
  const [actor, coast, third] = desk.querySelectorAll('.inputs img')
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
  const customize = part('.customize')
  const extra = part('[data-extra]')
  const breeze = part('[data-breeze]')
  let rules
  let stopGame
  function startGame() {
    stopGame?.()
    extra.querySelector('span').textContent = rules.extra
      ? text('改回三封信','Back to three') : text('再加两封信','Add two letters')
    breeze.querySelector('span').textContent = rules.breeze
      ? text('让信停下来','Stop the wind') : text('让信随风飘','Add a breeze')
    stopGame = playMail(board,part('.play-tip'),[back,bird.img],zh,rules)
    syncRelay()
  }
  function newRule(button, key) {
    const question = button.textContent.trim()
    rules.recent = [...rules.recent, brief.textContent].slice(-2)
    rules[key] = !rules[key]
    startGame()
    const number = rules.extra ? text('五封','five') : text('三封','three')
    const drifting = rules.breeze && !reduce.matches
    const description = drifting
      ? text('信会随风飘动。','The letters drift with the wind.')
      : text('信封留在原位。','The envelopes stay in place.')
    captions(question,text('现在要收齐'+number+'信。'+description,'Collect '+number+' letters. '+description),key)
    board.focus({preventScroll:true})
    game.scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'})
  }
  extra.onclick = () => newRule(extra,'extra')
  breeze.onclick = () => newRule(breeze,'breeze')
  breeze.hidden = reduce.matches
  function record() {
    history.push({question:brief.textContent,answer:reply.textContent,
      scene:skies.findIndex(b=>b.dataset.sky===area.dataset.scene),pose:nextPose,
      layers:objects.map(({x,y,size,angle})=>({x,y,size,angle}))})
    if (history.length>16) history.shift()
    undo.hidden=false
  }
  function captions(question,answer,task) {
    const prior=part('.prior')
    const recent=history.slice(game.hidden ? -1 : -2).map(entry=>entry.question)
    if (!game.hidden) recent.push(...rules.recent)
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
      task, actor:text('海鹦阿岚','Puffin'), sky:selected.getAttribute('aria-label'), file:file.textContent
    }}))
    for(const el of [brief, reply]) motion(el,[{opacity:.28,transform:'translateY(4px)'},{opacity:1,transform:'none'}])
  }
  function display() {
    const skyIndex=skies.findIndex(b=>b.dataset.sky===area.dataset.scene)
    artist.dataset.swatch=area.dataset.scene
    actor.src=bird.img.src
    coast.src=skies[skyIndex].firstElementChild.src
    follow[0].querySelector('span').textContent=sunset[skyIndex]
    follow[1].querySelector('span').textContent=directions[nextPose]
    follow[0].dataset.short=text(['换落日','换星空','换晴天'],['Sunset','Night','Daylight'])[skyIndex]
    follow[1].dataset.short=text(['贴海飞','俯冲','展翅'],['Glide','Dive','Soar'])[nextPose]
    follow[2].dataset.short=text('做成游戏','Make a game')
    undo.hidden=!history.length
    syncRelay()
  }
  function showGame(active) {
    stopGame?.()
    stopGame=null
    game.hidden=!active
    root.hidden=active
    file.textContent=active?text('风铃岛来信.html','Windbell-Mail.html'):filename
    part('.followups').hidden=active
    third.hidden=active
    customize.hidden=!active
    if (active) {
      rules={extra:false,breeze:false,recent:[]}
      startGame()
      board.focus({preventScroll:true})
      game.scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'})
    } else {
      follow[2].focus({preventScroll:true})
    }
  }
  part('[data-html]').onclick=()=>saveGame(part('[data-html]'),rules,part('.play-tip'))
  async function saveGame(button,settings,status) {
    button.disabled=true
    const title=text('风铃岛来信.html','Windbell-Mail.html')
    const chosen=JSON.stringify({extra:settings.extra,breeze:settings.breeze})
    try {
      const assets = await Promise.all([back.src,bird.img.src].map(async src=>{
        const res=await fetch(src)
        if(!res.ok) throw Error()
        const blob=await res.blob()
        return new Promise((resolve,reject)=>{
          const reader=new FileReader()
          reader.onload=()=>resolve(reader.result)
          reader.onerror=reject
          reader.readAsDataURL(blob)
        })
      }))
      const standalone=`<!doctype html><html lang="${zh?'zh-CN':'en'}"><meta charset="utf-8"><title>Sky Post</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{margin:0;display:grid;min-height:100dvh;place-content:center;background:#142439;color:white;text-align:center;font:16px/1.5 system-ui}
canvas{width:min(96vw,146vh,1280px);aspect-ratio:16/9;display:block;cursor:pointer;touch-action:manipulation;border-radius:12px}
</style><canvas width="1280" height="720" role="application" aria-label="${board.getAttribute('aria-label')}" tabindex="0"></canvas>
<p role="status"></p><script>
const images=${JSON.stringify(assets)}.map(src=>{const img=new Image(); img.src=src;return img})
Promise.all(images.map(i=>i.decode())).then(()=>{const field=document.querySelector('canvas')
field.focus();(${playMail.toString()})(field,document.querySelector('p'),images,${zh},${chosen})})
</script></html>`
      const link=document.createElement('a')
      link.download=title
      link.href=URL.createObjectURL(new Blob([standalone],{type:'text/html;charset=utf-8'}))
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    } catch {
      status.textContent=text('下载失败，请重试。','Could not save the game. Please try again.')
    } finally { button.disabled=false }
  }
  part('[data-paper]').onclick=()=>{
    showGame(false)
    const prev=history.pop()
    captions(prev.question,prev.answer)
    display()
  }
  board.addEventListener('keydown',e=>{if(e.key==='Escape') part('[data-paper]').click()})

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
  for (const button of follow) button.addEventListener('click',()=>revise(async()=>{
    const question=button.textContent.trim()
    const request=button.dataset.request
    record()
    if (request==='game') {
      try {
        await Promise.all([back.decode(),bird.img.decode()])
        showGame(true)
        captions(question,text('沿用了你选的海鹦和天空。收齐三封信就过关，还能下载离线玩。','I kept your puffin and sky. Collect all three letters to win, or save the game to play offline.'),request)
      } catch {
        history.pop()
        say(text('素材尚未准备好，请重试。','Could not load the artwork. Try again.'))
      }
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



  // The postcard, the second example and both downloads use the same project state.
  const relay = document.querySelector('.relay')
  const paper = relay.querySelector('[data-linked-proof]')
  const mini = relay.querySelector('[data-linked-game]')
  const message = relay.querySelector('[data-linked-status]')
  const stock = relay.querySelector('.stock')
  const palettes = [...relay.querySelectorAll('[data-palette]')]
  const downloadGame = relay.querySelector('[data-get-game]')
  const downloadPaper = relay.querySelector('[data-get-proof]')
  const activeRules = () => game.hidden ? {extra:false,breeze:false} : rules
  let stopPreview, lastGame, lastPrint, visible = false
  // A first canvas render must not use fallback metrics for the postcard type.
  const typeReady = document.fonts.load('600 21px Space').catch(()=>[])
  let typeLoaded = false
  typeReady.then(()=>{ typeLoaded = true; syncRelay() })
  function updateOutputs() {
    if (!typeLoaded) return
    const art = [back,bird.img]
    if (art.concat(objects[0].img).some(img => !img.complete || !img.naturalWidth)) return
    const key = art.map(img => img.src).join('/')
    const signature = key + JSON.stringify(objects.map(({x,y,angle,width})=>[x,y,angle,width]))
    if (signature !== lastPrint) {
      const doc = compose(back,objects)
      const ctx = paper.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(doc.canvas,0,0,paper.width,paper.height)
      lastPrint = signature
      paper.dataset.scene = area.dataset.scene
    }
    const {extra,breeze} = activeRules()
    const current = key + extra + breeze
    if (current !== lastGame) {
      stopPreview?.()
      stopPreview = playMail(mini, message, art, zh, {extra,breeze})
      lastGame = current
    }
  }
  function syncRelay() {
    for (const button of palettes) button.setAttribute('aria-pressed',String(button.dataset.palette === area.dataset.scene))
    stock.children[0].src = back.src
    stock.children[1].src = bird.img.src
    if (visible) updateOutputs()
  }
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting
    if (visible) updateOutputs()
  },{rootMargin:'240px'}).observe(paper)
  for (const img of [back, ...objects.map(item=>item.img)]) img.addEventListener('load',syncRelay)
  area.addEventListener('lostpointercapture', syncRelay)
  area.addEventListener('keydown', syncRelay)
  desk.addEventListener('assembly', syncRelay)
  for (const button of palettes) {
    button.onclick = async () => {
      if (requests.size || desk.hasAttribute('aria-busy')) return
      const selected = skies.find(btn => btn.dataset.sky === button.dataset.palette)
      if (selected.dataset.sky === area.dataset.scene) return
      if (game.hidden) {
        await selected.onclick()
      } else if (await sky(selected)) {
        display()
        startGame()
      }
      if (selected.dataset.sky !== area.dataset.scene) message.textContent=text('背景载入失败，请再试一次。','Could not load the sky. Please try again.')
    }
  }
  function returnToDesk(asGame) {
    part('[data-project="sky-post"]').click()
    if (asGame && game.hidden) follow[2].click()
    else if (!asGame && !game.hidden) part('[data-paper]').click()
    if (!asGame) bird.el.focus({preventScroll:true})
    else if (!game.hidden) board.focus({preventScroll:true})
    desk.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
  }
  relay.querySelector('[data-return-art]').onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    returnToDesk(false)
  }
  relay.querySelector('[data-play-editor]').onclick = () => returnToDesk(true)
  downloadGame.onclick = () => saveGame(downloadGame,activeRules(),message)
  downloadPaper.onclick = async () => {
    if (requests.size || exporting) return
    downloadPaper.disabled = true
    try { await saveCard('psd',msg=>{ message.textContent=msg }) }
    finally { downloadPaper.disabled=false }
  }

  display()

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
    const items = objects.map(s => ({ ...s }))
    const isPSD = format === 'psd'
    notify(text('正在准备文件…','Preparing your file…'))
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
      await typeReady
      const doc = compose(sky, items)
      const blob = writer
        ? new Blob([writer.encode(doc)], {type:'image/vnd.adobe.photoshop'})
        : await new Promise(done => doc.canvas.toBlob(done,'image/png'))
      const a = document.createElement('a')
      a.download = `Sky-Post-${scene}.${format}`
      a.href = URL.createObjectURL(blob)
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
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
