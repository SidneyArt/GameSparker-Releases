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
  function playMail(canvas, status, art, chinese, {extra, breeze, route:customRoute}, onPlace) {
    const ctx = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const language = (a,b) => chinese ? a : b
    const signal = new AbortController()
    const on = (node, event, fn) => node.addEventListener(event, fn, { signal:signal.signal })
    let x, y, goalX, goalY, score, letters, frame, time, last, burst
    const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
    const total = extra ? 5 : 3
    if(onPlace) breeze=false
    // Keep the running game when the art director swaps a source. Updating
    // image dimensions must not recreate the level or reset collected letters.
    let width, height, h, w
    function measureArt() {
      if (art.some(img => !img.naturalWidth)) return
      const scale = Math.max(1280 / art[0].naturalWidth, 720 / art[0].naturalHeight)
      width = art[0].naturalWidth * scale
      height = art[0].naturalHeight * scale
      const aspect = art[1].naturalWidth / art[1].naturalHeight
      h = Math.min(246, 256 / aspect)
      w = h * aspect
    }
    measureArt()
    for (const img of art) on(img, 'load', () => {
      measureArt()
      request()
    })
    const travel = (u,v) => { goalX = clamp(u,w/2+10,1270-w/2); goalY = clamp(v,h/2+12,708-h/2) }
    canvas.dataset.goal = total
    canvas.dataset.wind = breeze ? 'on' : 'off'
    const progress = () => {
      if (onPlace) {
        status.textContent=language('拖动信封调整路线','Drag the letters')
        return
      }
      canvas.dataset.score = score
      status.textContent = score===total
        ? language('已收齐，点画面重玩','Tap to replay')
        : language('点信封收信','Tap a letter') + '  ' + score + ' / ' + total
    }
    function reset() {
      time = 0
      last = 0
      score = 0
      burst = []
      const route = extra ? [[344,191],[463,501],[685,232],[889,508],[1100,237]] : [[435,217],[715,490],[1060,220]]
      const positions=customRoute?.length===total ? customRoute : route
      canvas.dataset.route=JSON.stringify(positions)
      letters = positions.map(([u,v]) => ({u,v,baseX:u,baseY:v}))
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
      if(onPlace){
        ctx.save()
        ctx.beginPath();ctx.moveTo(x,y)
        for(const l of letters)ctx.lineTo(l.u,l.v)
        ctx.setLineDash([14,14]);ctx.strokeStyle='#fffaf1';ctx.shadowColor='#18374a';ctx.shadowBlur=7;ctx.lineWidth=5;ctx.stroke()
        const l=letters[focusLetter]
        ctx.beginPath();ctx.arc(l.u,l.v,88,0,Math.PI*2);ctx.setLineDash([]);ctx.stroke()
        ctx.restore()
      }
      const bob = still || onPlace ? 0 : Math.sin(time*3.2)*9
      for (const [i,l] of letters.entries()) {
        if (l.taken) continue
        if (breeze && !still) {
          l.u = l.baseX + Math.sin(time*1.8 + i*1.3)*57
          l.v = l.baseY + Math.cos(time*2.25 + i*1.8)*65
        }
        if (!onPlace && Math.hypot(x-l.u,y-l.v)<99) {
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
      if ((!still && !onPlace && score < total) || burst.length || dist > .5) request()
    }
    // Editing the route only sets the initial positions. The exported game
    // reads the same coordinates without including an editing surface.
    let drag, focusLetter=0
    if(onPlace){
      const point=e=>{
        const r=canvas.getBoundingClientRect()
        return [(e.clientX-r.left)/r.width*1280,(e.clientY-r.top)/r.height*720]
      }
      const set=(u,v)=>{
        u=clamp(Math.round(u),150,1130)
        v=clamp(Math.round(v),148,590)
        if(Math.hypot(u-175,v-393)<182 || letters.some((l,i)=>i!==focusLetter&&Math.hypot(l.u-u,l.v-v)<165))return
        Object.assign(letters[focusLetter],{u,v,baseX:u,baseY:v})
        onPlace(letters.map(l=>[l.u,l.v]))
        canvas.dataset.route=JSON.stringify(letters.map(l=>[l.u,l.v]))
        request()
      }
      on(canvas,'pointerdown',e=>{
        if(e.button!==0)return
        const [u,v]=point(e)
        const i=letters.findIndex(l=>Math.hypot(l.u-u,l.v-v)<88)
        if(i<0)return
        drag=e.pointerId
        focusLetter=i
        canvas.setPointerCapture(drag)
        request()
      })
      on(canvas,'pointermove',e=>{if(drag===e.pointerId)set(...point(e))})
      on(canvas,'lostpointercapture',()=>{ drag=undefined })
      on(canvas,'keydown',e=>{
        const l=letters[focusLetter]
        const delta={ArrowUp:[0,-16],ArrowDown:[0,16],ArrowLeft:[-16,0],ArrowRight:[16,0]}[e.key]
        if(delta)set(l.u+delta[0],l.v+delta[1])
        else if(e.key==='Enter'||e.key===' ') {
          focusLetter=(focusLetter+1)%letters.length
          request()
        } else return
        e.preventDefault()
      })
    }else{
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
    }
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
    stopGame = playMail(board,part('.play-tip'),[back,bird.img],zh,activeRules())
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
  extra.addEventListener('demo-apply',()=>newRule(extra,'extra'))
  breeze.addEventListener('demo-apply',()=>newRule(breeze,'breeze'))
  breeze.hidden = reduce.matches
  function snapshotEdit() {
    return {study,question:brief.textContent,answer:reply.textContent,
      scene:skies.findIndex(b=>b.dataset.sky===area.dataset.scene),pose:nextPose,
      layers:objects.map(({x,y,size,angle})=>({x,y,size,angle}))}
  }
  function record(step=snapshotEdit()) {
    history.push(step)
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
      task, actor:text('海鹦阿岚','Puffin'), sky:selected.getAttribute('aria-label'), file:file.textContent,
      fromSky:skies[history.at(-1)?.scene]?.getAttribute('aria-label'),
      fromPose:text(['展翅','滑翔','俯冲'],['Soar','Glide','Dive'])[history.at(-1)?.pose],
      pose:text(['展翅','滑翔','俯冲'],['Soar','Glide','Dive'])[nextPose],
      count:rules?.extra ? 5 : 3, wind:rules?.breeze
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
  part('[data-html]').onclick=()=>saveGame(part('[data-html]'),activeRules(),part('.play-tip'))
  async function standaloneMail(settings) {
    const chosen=JSON.stringify({extra:settings.extra,breeze:settings.breeze,route:settings.route})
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
    return `<!doctype html><html lang="${zh?'zh-CN':'en'}"><meta charset="utf-8"><title>Sky Post</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{margin:0;display:grid;min-height:100dvh;place-content:center;background:#142439;color:white;text-align:center;font:16px/1.5 system-ui}
canvas{width:min(96vw,146vh,1280px);aspect-ratio:16/9;display:block;cursor:pointer;touch-action:manipulation;border-radius:12px}
</style><canvas width="1280" height="720" role="application" aria-label="${board.getAttribute('aria-label')}" tabindex="0"></canvas>
<p role="status"></p><script>
const images=${JSON.stringify(assets)}.map(src=>{const img=new Image(); img.src=src;return img})
Promise.all(images.map(i=>i.decode())).then(()=>{const field=document.querySelector('canvas')
field.focus();(${playMail.toString()})(field,document.querySelector('p'),images,${zh},${chosen})})
</script></html>`
  }
  async function saveGame(button,settings,status) {
    button.disabled=true
    try {
      const html=await standaloneMail(settings)
      downloadBlob(new Blob([html],{type:'text/html;charset=utf-8'}),text('风铃岛来信.html','Windbell-Mail.html'))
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
  for (const button of follow) button.addEventListener('demo-apply',()=>revise(async()=>{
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
    study=saved.study
    markStudy()
    const index=historyOnBoard.findIndex(h=>h.entry===saved)
    if(index>=0)historyOnBoard.splice(index,1)
    revert.disabled=!historyOnBoard.length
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
    study=null
    markStudy()
    historyOnBoard.length=0
    revert.disabled=true
    history.length=0
    captions(initial.question,initial.answer)
  })

  // The board, timeline, game and downloads all use the live artwork.
  const relay = document.querySelector('.relay')
  const paper = relay.querySelector('[data-linked-proof]')
  const mini = relay.querySelector('[data-linked-game]')
  const message = relay.querySelector('[data-linked-status]')
  const palettes = [...relay.querySelectorAll('[data-palette]')]
  const downloadGame = relay.querySelector('[data-get-game]')
  const downloadPaper = relay.querySelector('[data-get-proof]')
  const deliveryRoutes=new Map()
  const activeRules=()=>{
    const {extra,breeze}=game.hidden ? {extra:false,breeze:false} : rules
    return {extra,breeze,route:deliveryRoutes.get(extra)}
  }
  let arrangingMail=false
  const routeButton=pickRoute('[data-edit-route]')
  const resetRoute=pickRoute('[data-reset-route]')
  function pickRoute(s){return relay.querySelector(s)}
  function setRouteMode(edit){
    arrangingMail=edit
    mini.toggleAttribute('data-arranging',edit)
    routeButton.setAttribute('aria-pressed',String(edit))
    routeButton.querySelector('span').textContent=edit?text('试飞','Fly'):text('编辑路线','Edit route')
    resetRoute.hidden=!edit
    lastGame=undefined
    updateOutputs()
  }
  routeButton.onclick=()=>{
    setRouteMode(!arrangingMail)
    mini.focus({preventScroll:true})
  }
  resetRoute.onclick=()=>{
    deliveryRoutes.delete(activeRules().extra)
    setRouteMode(true)
  }
  let stopPreview, lastGame, lastPrint, visible = false
  // A first canvas render must not use fallback metrics for the postcard type.
  const typeReady = document.fonts.load('600 21px Space').catch(()=>[])
  let typeLoaded = false
  typeReady.then(()=>{ typeLoaded = true; syncRelay() })
  // Render the user's current layers with each sky. The thumbnails, shot and
  // export all use the same artwork rectangle, excluding the paper margins.
  const pick = selector=>relay.querySelector(selector)
  const boardView = pick('.choice-board')
  const variantSkies = new Map()
  // Use the same layer state as the editor. Cards choose source files;
  // the PSD, the film and the game are always rendered from the live choice.
  const stage=pick('.flow-stage'), cast=pick('[data-cast]')
  const messageBoard=pick('[data-board-status]')
  const castButtons=[...stage.querySelectorAll('[data-board-actor]')]
  const noteField=pick('.direction-card textarea')
  const studyButton=pick('[data-layout-test]'), revert=pick('[data-board-undo]')
  const compare=pick('[data-compare]'), wipe=pick('.wipe'), divider=wipe.querySelector('input')
  const priorCanvas=wipe.querySelector('canvas')
  const nodes=new Map([...stage.querySelectorAll('[data-node]')].map(n=>[n.dataset.node,n]))
  const choices=palettes.map(b=>b.dataset.palette)
  const captionsBySky=palettes.map(b=>b.textContent.trim())
  const frameNames=text(['远景','低飞','特写'],['Wide','Low flight','Close-up'])
  const poseNames=castButtons.map(b=>b.title)
  const stateKey=()=>JSON.stringify([nextPose, ...objects.map(o=>[o.x,o.y,o.width,o.angle])])
  let study=null, rendered=false, pinned=false, working=false
  const layersNow=()=>objects.map(({x,y,size,width,angle})=>({x,y,size,width,angle}))
  const historyOnBoard=[]
  function rememberBoard(item){
    if(historyOnBoard.length>=20)historyOnBoard.shift()
    historyOnBoard.push(item)
    revert.disabled=false
  }
  function rememberVisual(){
    return {sky:area.dataset.scene,pose:nextPose,layers:layersNow(),study}
  }
  function showDiff(on) {
    wipe.hidden=!on
    compare.setAttribute('aria-pressed',String(on))
    divider.value=50
    divider.oninput()
  }
  divider.oninput=()=>wipe.style.setProperty('--split',divider.value+'%')
  compare.onclick=()=>{
    if (!pinned) {
      const alt=area.dataset.scene==='sun'?'night':'sun'
      const img=variantSkies.get(alt)
      if (!img?.naturalWidth) return
      const ctx=priorCanvas.getContext('2d')
      ctx.drawImage(compose(img,withLayout(alt,objects)).canvas,0,0,priorCanvas.width,priorCanvas.height)
      wipe.querySelector('span').textContent=captionsBySky[choices.indexOf(alt)]
    }
    showDiff(wipe.hidden)
  }
  function keepProof() {
    if(!rendered){rendered=true;return}
    priorCanvas.getContext('2d').drawImage(paper,0,0)
    wipe.querySelector('span').textContent=text('上一版','Previous')
    pinned=true
  }
  function withLayout(id,items,plan=study) {
    if (!plan) return items
    const placement=plan.frames[id]
    return items.map((item,i)=>({...item,...placement[i]}))
  }
  // Bound rotated layers exactly as the workbench does, including tall poses.
  function arrangements() {
    const original=layersNow()
    const frames={}
    const ratio=bird.ratio
    const width=Math.min(.71,ratio*.46)
    for(const [id,cx,cy,cs,bx,by,bs,angle] of [
      ['day',.26,.18,.19,.72,.31,width*.44,-.10],
      ['sun',.77,.20,.24,.47,.68,width*.65,.04],
      ['night',.20,.22,.17,.60,.50,width,-.06]
    ]){
      objects[0].move(cx,cy,cs,0)
      bird.move(bx,by,bs,angle)
      frames[id]=layersNow()
    }
    moveLayers(original)
    return {original,frames}
  }
  function moveLayers(values){
    values.forEach(({x,y,size,angle},i)=>objects[i].move(x,y,size,angle))
  }
  function markStudy(){
    if(study) study={...study,applied:stateKey()}
    studyButton.setAttribute('aria-pressed',String(!!study))
    studyButton.querySelector('span').textContent=study?text('回到原构图','Original layout'):text('试三种构图','Try three layouts')
    palettes.forEach((b,i)=>{
      b.querySelector('span').firstChild.textContent=captionsBySky[i]+(study?' · '+frameNames[i]:'')
    })
  }
  function refreshBoard(){
    if (study && study.applied!==stateKey() && !destination && !working) {
      study=null
      markStudy()
    }
    if(cast.src!==bird.img.src)cast.src=bird.img.src
    pick('[data-pose-name]').textContent=poseNames[nextPose]
    castButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===nextPose)))
    drawWires()
  }
  async function applyChoice(change,rollback=false){
    if (working || requests.size || desk.hasAttribute('aria-busy')) return
    working=true
    const previous=rememberVisual()
    const entry=game.hidden && !rollback ? snapshotEdit():null
    const target=change.sky || previous.sky
    try {
      if (target!==previous.sky && !await sky(skies[choices.indexOf(target)])) throw Error()
      if (change.pose!=null && nextPose!==change.pose && !await pose(change.pose)) throw Error()
      if (change.action==='study') {
        const previousLayout=study?.original
        study=study?null:arrangements()
        moveLayers(study?.frames[target] || previousLayout)
      } else if (change.layers) {
        study=change.study
        moveLayers(change.layers)
      } else if (change.pose!=null) {
        if (study) study=arrangements()
        if (study) moveLayers(study.frames[target])
      } else if (study) moveLayers(study.frames[target])
      markStudy()
      await Promise.all([back.decode(),bird.img.decode()])
      if (!rollback) {
        if(entry)record(entry)
        rememberBoard({...previous,entry})
      }else if(change.entry && change.entry===history.at(-1)){
        history.pop()
      }
      display()
      const label=palettes.find(b=>b.dataset.palette===target).textContent.trim()
      const before=Math.round(previous.layers[1].width*100), after=Math.round(bird.width*100)
      const size=before===after?'':text('主体宽度 ','Subject width ')+before+'% → '+after+'% · '
      messageBoard.textContent=label+' · '+size+text('已同步到源稿、短片和游戏。','Updated the PSD, film and game.')
      if (!reduce.matches) {
        motion(paper,[{opacity:.55},{opacity:1}])
        if (boardView.dataset.view==='pair') motion(mini,[{opacity:.55},{opacity:1}])
        if(change.action==='study'){
          palettes.forEach((b,i)=>b.animate([{opacity:.4,transform:'translateX(-6px)'},{opacity:1,transform:'none'}],{duration:310,delay:i*110,fill:'backwards'}))
        }
      }
      return true
    } catch {
      messageBoard.textContent=text('素材未能载入，请重试。','Could not load the source. Try again.')
      return false
    } finally { working=false }
  }
  for(const [i,b] of castButtons.entries()) b.onclick=()=>{
    if (i!==nextPose) applyChoice({pose:i})
  }
  for(const b of palettes) b.onclick=()=>{
    if(b.dataset.palette!==area.dataset.scene) applyChoice({sky:b.dataset.palette})
  }
  studyButton.onclick=()=>applyChoice({action:'study'})

  // A wire is a choice, not a decoration. Dropping on the proof makes
  // exactly the same edit as tapping the corresponding option.
  const svg=pick('[data-wires]')
  const lines=[]
  function wire(from,to,kind){
    const path=document.createElementNS('http://www.w3.org/2000/svg','path')
    svg.append(path)
    lines.push({from,to,path,kind})
    return path
  }
  const endpoint=(id,side)=>nodes.get(id).querySelector('.port-'+side)
  wire(endpoint('actor','down'),endpoint('request','up'),'down')
  for(const key of choices){
    wire(endpoint('request','out'),endpoint('proof-'+key,'in'),'fan')
    wire(endpoint('proof-'+key,'out'),endpoint('chosen','in'),key)
  }
  const ghost=wire(null,null,'trace')
  let gesture
  function curve(x,y,u,v,down){
    const dx=down?0:Math.max(30,Math.abs(u-x)*.5)
    const dy=down?Math.max(10,Math.abs(v-y)*.5):0
    return 'M'+x+','+y+' C'+(x+dx)+','+(y+dy)+' '+(u-dx)+','+(v-dy)+' '+u+','+v
  }
  function drawWires(){
    const r=stage.getBoundingClientRect()
    if(!r.width || getComputedStyle(svg).display==='none')return
    const anchor=el=>{
      const a=el.getBoundingClientRect()
      return [a.left+a.width*.5-r.left,a.top+a.height*.5-r.top]
    }
    for(const {from,to,path,kind} of lines){
      if(!from)continue
      path.setAttribute('d',curve(...anchor(from),...anchor(to),kind==='down'))
      path.classList.toggle('routed',kind===area.dataset.scene)
    }
    if(gesture?.link)ghost.setAttribute('d',curve(...anchor(gesture.link),gesture.x-r.left,gesture.y-r.top))
    else ghost.removeAttribute('d')
  }
  const resizeBoard=new ResizeObserver(drawWires)
  resizeBoard.observe(stage)
  for(const n of nodes.values())resizeBoard.observe(n)
  const positions=()=>Object.fromEntries([...nodes].map(([name,n])=>[name,[parseFloat(n.style.getPropertyValue('--x')),parseFloat(n.style.getPropertyValue('--y'))]]))
  const initialLayout=positions()
  function place(n,x,y){
    n.style.setProperty('--x',x)
    n.style.setProperty('--y',y)
  }
  function resetLayout(layout){
    for(const [name,[x,y]] of Object.entries(layout)) place(nodes.get(name),x,y)
    drawWires()
  }
  pick('[data-tidy]').onclick=()=>{
    const layout=positions()
    if(JSON.stringify(layout)===JSON.stringify(initialLayout))return
    rememberBoard({layout})
    resetLayout(initialLayout)
  }
  revert.onclick=async()=>{
    if(working)return
    const state=historyOnBoard.pop()
    if(!state)return
    if(state.layout)resetLayout(state.layout)
    else if(!await applyChoice(state,true))historyOnBoard.push(state)
    revert.disabled=!historyOnBoard.length
  }
  let suppress=false
  stage.addEventListener('click',e=>{
    if(suppress && e.detail){e.preventDefault();e.stopImmediatePropagation()}
    suppress=false
  },true)
  stage.addEventListener('pointerdown',e=>{
    suppress=false
    if(gesture||e.button!==0||e.target.closest('input,textarea,a,button:not([data-palette])')||getComputedStyle(svg).display==='none')return
    const n=e.target.closest('[data-node]')
    if(!n || (!n.matches('.option-card') && !e.target.closest('.file-caption')))return
    const link=e.target.closest('.option-card .port-out')
    const r=n.getBoundingClientRect()
    gesture={n,link,id:e.pointerId,layout:positions(),x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,baseX:e.clientX,baseY:e.clientY}
    if(link)e.preventDefault()
  })
  stage.addEventListener('pointermove',e=>{
    const g=gesture
    if(!g||e.pointerId!==g.id)return
    if(!g.dragging && Math.hypot(e.clientX-g.baseX,e.clientY-g.baseY)<4)return
    if(!g.dragging){
      g.dragging=true
      stage.setPointerCapture(e.pointerId)
      g.n.classList.add('moving')
    }
    g.x=e.clientX
    g.y=e.clientY
    const r=stage.getBoundingClientRect()
    if(g.link) {
      const dest=nodes.get('chosen').getBoundingClientRect()
      g.accept=g.x>=dest.left-14&&g.x<=dest.right&&g.y>=dest.top&&g.y<=dest.bottom
      stage.dataset.linking=g.accept?'ready':'drag'
    }else{
      place(g.n,100*clip(g.x-r.left-g.dx,6,r.width-g.n.offsetWidth-6)/r.width,100*clip(g.y-r.top-g.dy,6,r.height-g.n.offsetHeight-6)/r.height)
    }
    drawWires()
  })
  function stopMove(e){
    const g=gesture
    if(!g||g.id!==e.pointerId)return
    gesture=null
    if(!g.dragging)return
    suppress=true
    g.n.classList.remove('moving')
    delete stage.dataset.linking
    if(e.type!=='pointerup') resetLayout(g.layout)
    else if(g.link) {
      if(g.accept)g.n.querySelector('button').click()
    } else rememberBoard({layout:g.layout})
    drawWires()
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,stopMove)


  function putArt(ctx, skyImage, items) {
    const scale = Math.max(1600/skyImage.naturalWidth,900/skyImage.naturalHeight)
    const w=skyImage.naturalWidth*scale,h=skyImage.naturalHeight*scale
    ctx.drawImage(skyImage,(1600-w)/2,(900-h)/2,w,h)
    for (const item of items) {
      ctx.save()
      ctx.translate(item.x*1600,item.y*900)
      ctx.rotate(item.angle)
      const lw=1600*item.width,lh=lw/item.ratio
      ctx.drawImage(item.img,-lw/2,-lh/2,lw,lh)
      ctx.restore()
    }
  }
  function paintOption(button) {
    const image = variantSkies.get(button.dataset.palette)
    if (!image?.naturalWidth || objects.some(s=>!s.img.naturalWidth)) return
    const canvas = button.querySelector('canvas'),ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0)
    putArt(ctx,image,withLayout(button.dataset.palette,objects))
    const index=choices.indexOf(button.dataset.palette)
    const preview=montageFrames[index]
    preview.getContext('2d').drawImage(canvas,0,0,preview.width,preview.height)
    if(+reel.dataset.takeNumber===index+3)drawMontage(index)
  }
  // Character study on the left, turntable on the right. Their native sizes
  // add up to the 1280 × 720 canvas. The two clips remain independent.
  function drawStudy(canvas,item,doc) {
    const c=canvas.getContext('2d')
    c.imageSmoothingQuality='high'
    c.fillStyle='#fff8e7'
    c.fillRect(0,0,560,720)
    c.fillStyle='#162c48'
    c.font='italic 700 66px Georgia,serif'
    c.fillText('Sky Post',46,108)
    c.drawImage(doc.children[5].canvas,337,34,189,85)
    c.fillStyle='#d35130'
    c.fillRect(46,149,466,3)
    const w=Math.min(468,385*item.ratio),h=w/item.ratio
    c.drawImage(item.img,280-w/2,366-h/2,w,h)
    c.fillStyle='#162c48'
    c.font='600 20px Space, sans-serif'
    c.fillText('W I N D B E L L    I S L A N D',46,650)
    c.font='600 20px Space, sans-serif'
    c.fillText('01  /  03',429,650)
    c.drawImage(doc.children[6].canvas,0,0,920,18,46,589,469,11)
  }

  function renderBoard(doc) {
    drawStudy(pick('[data-study]'),bird,doc)
    const artwork=doc.canvas
    for (const button of palettes) {
      const name = button.dataset.palette
      if (!variantSkies.has(name)) {
        const skyImage = new Image()
        variantSkies.set(name,skyImage)
        skyImage.onload=()=>paintOption(button)
        skyImage.onerror=()=>{variantSkies.delete(name)}
        skyImage.src=skies.find(b=>b.dataset.sky===name).dataset.src
      }
      paintOption(button)
    }
    for (const canvas of [pick('[data-art-cut]'),pick('[data-take="1"]')]) {
      const ctx=canvas.getContext('2d')
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(artwork,32,32,1600,900,0,0,canvas.width,canvas.height)
    }
  }
  const editProof=pick('[data-edit-proof]')
  editProof.onclick=()=>returnToDesk(false)

  // The short uses the project cover, a character study, the actual turntable
  // and a local score. Start times are shared by playback and the .scut file.
  const reel=pick('.reel')
  const turntable=pick('[data-figure]')
  const soundtrack=new Audio()
  soundtrack.preload='none'
  const scrub=pick('[data-seek-film]')
  const startFilm=pick('[data-movie-start]')
  const roll=pick('[data-roll]')
  const quiet=pick('[data-quiet]')
  const swap=pick('[data-swap-cut]')
  const scores=[...relay.querySelectorAll('[data-score-src]')]
  const problem=pick('.reel-error')
  let musicIndex=0, artFirst=true, playingFilm=false, filmFrame=0
  const stillSources=['Sources/Sketch.webp','Artwork.png','Sources/Turntable.mp4']
  const sounds=['Sources/Music Box.mp3','Sources/Summer Dusk.mp3']
  const shotTitles=text(['角色草图','你的插画','手办转台'],['Sketch','Your artwork','Turntable']).concat(captionsBySky)
  let montage=false
  const sequence=pick('[data-sequence]')
  const montageCanvas=pick('[data-montage]')
  const montageFrames=[3,4,5].map(n=>pick('[data-take="'+n+'"]'))
  const cuts = () => montage ? [
    ...choices.map((sky,i)=>({shot:i+3,start:i*2,duration:2,source:'Options/'+sky+'.png'})),
    {shot:2,start:6,duration:6,source:stillSources[2]}
  ] : (artFirst?[1,0,2]:[0,1,2]).map((shot,i)=>({
    shot, start:3*i, duration:i===2?6:3, source:stillSources[shot]
  }))
  const clock=seconds=>'00:'+String(Math.floor(seconds)).padStart(2,'0')
  function cue(seconds) {
    const clip=cuts().find(c=>seconds<c.start+c.duration) ?? cuts()[2]
    scrub.value=seconds
    scrub.setAttribute('aria-valuetext',clock(seconds)+' · '+shotTitles[clip.shot])
    pick('.film-bed').style.setProperty('--pos',seconds/12*100+'%')
    pick('[data-clock]').textContent=clock(seconds)
    if (+reel.dataset.takeNumber!==clip.shot || !pick('[data-shot-title]').textContent) {
      reel.dataset.takeNumber=clip.shot
      if(clip.shot>=3) drawMontage(clip.shot-3)
      pick('[data-shot-title]').textContent=shotTitles[clip.shot]
    }
    if (clip.shot!==2) {
      turntable.pause()
    } else {
      if (turntable.networkState===HTMLMediaElement.NETWORK_EMPTY) turntable.load()
      const at=seconds-clip.start
      if (!playingFilm || Math.abs(turntable.currentTime-at)>.18) turntable.currentTime=at
      if (playingFilm && turntable.paused && !soundtrack.paused) turntable.play().catch(()=>{})
    }
  }
  function filmState(active) {
    playingFilm=active
    reel.toggleAttribute('data-playing',active)
    for (const action of [roll,startFilm]) action.setAttribute('aria-label',active?text('暂停短片','Pause film'):text('播放短片','Play film'))
    cancelAnimationFrame(filmFrame)
    if (!active) {
      soundtrack.pause()
      turntable.pause()
    }
  }
  function updateTime() {
    if (!playingFilm) return
    if (soundtrack.currentTime>=12 || soundtrack.ended) {
      filmState(false)
      cue(12)
      return
    }
    cue(soundtrack.currentTime)
    filmFrame=requestAnimationFrame(updateTime)
  }
  function failedPlayback() {
    filmState(false)
    problem.textContent=text('短片暂时无法播放，请重试。','Film unavailable. Try again.')
  }
  function playFilm() {
    problem.textContent=''
    if (+scrub.value>=12) cue(0)
    const source=scores[musicIndex].dataset.scoreSrc
    if (soundtrack.getAttribute('src')!==source) soundtrack.src=source
    soundtrack.currentTime=+scrub.value
    filmState(true)
    soundtrack.play().catch(error=>{if(playingFilm && error.name!=='AbortError') failedPlayback()})
    updateTime()
  }
  startFilm.onclick=roll.onclick=()=>playingFilm ? filmState(false) : playFilm()
  scrub.oninput=()=>{
    if (playingFilm) soundtrack.currentTime=+scrub.value
    cue(+scrub.value)
  }
  quiet.onclick=()=>{
    soundtrack.muted=!soundtrack.muted
    quiet.setAttribute('aria-pressed',String(soundtrack.muted))
    quiet.setAttribute('aria-label',soundtrack.muted ? text('打开声音','Unmute') : text('静音','Mute'))
  }
  function drawMontage(i){
    const id=choices[i], img=variantSkies.get(id)
    if(!img?.naturalWidth)return
    const ctx=montageCanvas.getContext('2d')
    ctx.setTransform(.8,0,0,.8,0,0)
    putArt(ctx,img,withLayout(id,objects))
  }
  sequence.onclick=()=>{
    montage=!montage
    sequence.setAttribute('aria-pressed',String(montage))
    sequence.querySelector('span').textContent=montage?text('还原草图和插画','Restore sketch and artwork'):text('把白板三版剪进前 6 秒','Cut all three into the first 6s')
    reel.toggleAttribute('data-sequence-on',montage)
    swap.hidden=montage
    cue(0)
    if(playingFilm)soundtrack.currentTime=0
  }
  swap.onclick=()=>{
    artFirst=!artFirst
    swap.setAttribute('aria-pressed',String(artFirst))
    swap.querySelector('span').textContent=artFirst?text('用角色草图开场','Open with the sketch'):text('用我的插画开场','Open with my artwork')
    reel.toggleAttribute('data-swapped',artFirst)
    cue(0)
    if (playingFilm) soundtrack.currentTime=0
  }
  function setScore(index) {
    musicIndex=index
    scores.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===musicIndex)))
    const wave=pick('[data-wave]'),ctx=wave.getContext('2d')
    const peaks=atob(scores[index].dataset.peaks)
    ctx.clearRect(0,0,wave.width,wave.height)
    ctx.fillStyle='#92d5c8'
    for(let i=0;i<peaks.length;i++){
      const h=Math.max(2,peaks.charCodeAt(i)*wave.height/255)
      ctx.fillRect(4*i,(wave.height-h)/2,3,h)
    }
  }
  scores.forEach((b,i)=>b.onclick=()=>{
    setScore(i)
    playFilm()
  })
  turntable.addEventListener('error',failedPlayback)
  turntable.addEventListener('loadedmetadata',()=>cue(+scrub.value))
  // Pause an offscreen preview, including when the visitor switches projects.
  new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting) filmState(false)
    else if (turntable.preload==='none') turntable.preload='metadata'
  }).observe(reel)
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) filmState(false) })
  document.addEventListener('play',event=>{
    if (event.target!==turntable && event.target.tagName==='VIDEO') filmState(false)
  },true)
  setScore(0)
  cue(0)

  function updateOutputs() {
    if (!typeLoaded) return
    const art = [back,bird.img]
    if (art.concat(objects[0].img).some(img => !img.complete || !img.naturalWidth)) return
    const key = art.map(img => img.src).join('/')
    const signature = key + Boolean(study) + JSON.stringify(objects.map(({x,y,angle,width})=>[x,y,angle,width]))
    if (signature !== lastPrint) {
      const doc = compose(back,objects)
      keepProof()
      const ctx = paper.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(doc.canvas,0,0,paper.width,paper.height)
      renderBoard(doc)
      lastPrint = signature
      paper.dataset.scene = area.dataset.scene
    }
    mini.dataset.pose = nextPose
    paper.dataset.pose = nextPose
    const {extra,breeze} = activeRules()
    const current = [extra, breeze, arrangingMail].join('/')
    if (current !== lastGame) {
      stopPreview?.()
      stopPreview = playMail(mini,message,art,zh,activeRules(),arrangingMail?positions=>{
        deliveryRoutes.set(extra,positions)
      }:null)
      lastGame = current
    }
  }
  function syncRelay() {
    for (const button of palettes) button.setAttribute('aria-pressed',String(button.dataset.palette === area.dataset.scene))
    for (const b of relay.querySelectorAll('[data-shared-sky]')) {
      b.setAttribute('aria-pressed',String(b.dataset.sharedSky===area.dataset.scene))
    }
    boardView.dataset.activeSky = area.dataset.scene
    refreshBoard()
    if (visible) updateOutputs()
  }
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting
    if (visible) updateOutputs()
  },{rootMargin:'300px'}).observe(relay)
  for (const img of [back, ...objects.map(item=>item.img)]) img.addEventListener('load',syncRelay)
  area.addEventListener('lostpointercapture', syncRelay)
  area.addEventListener('keydown', syncRelay)
  desk.addEventListener('assembly', syncRelay)
  function returnToDesk(asGame) {
    if(arrangingMail)setRouteMode(false)
    if(asGame&&!game.hidden)startGame()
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
    try { await saveCard('psd',msg=>{ pick('[data-proof-status]').textContent=msg }) }
    finally { downloadPaper.disabled=false }
  }

  display()

  function presentation() {
    const title=text('角色短片','Character film')
    const video=cuts().map(({source,start,duration,shot})=>({
      id:'shot-'+shot,source,start,duration,fit:shot===2?'contain':'cover',x:shot===2?280/1280:0,volume:0
    }))
    return {
      format:'sparkcrate.cut/1',name:title,width:1280,height:720,fps:24,
      tracks:[
        {id:'image',kind:'video',name:text('镜头','Shots'),clips:video},
        {id:'study',kind:'video',name:text('角色原画','Character art'),clips:[
          {id:'drawing',start:6,duration:6,source:'Sources/Character.png',fit:'contain',x:-360/1280,volume:0}
        ]},
        {id:'music',kind:'audio',name:text('配乐','Music'),clips:[
          {id:'score',start:0,duration:12,source:sounds[musicIndex]}
        ]}
      ]
    }
  }
  function layoutBoard(scene) {
    const nodes=[],edges=[]
    function file(id,x,y,width,height,path,mime) {
      nodes.push({id,x,y,width,height,type:'file',file:path,mime})
    }
    function connect(fromNode,toNode,label) {
      edges.push({id:fromNode+'-'+toNode,fromNode,fromSide:'right',toNode,toSide:'left',toEnd:'arrow',label})
    }
    // Preserve how the visitor arranged the cards. The desktop document
    // also keeps each of the three uncomposited skies and the cloud.
    const layout=positions()
    const xy=name=>[layout[name][0]*23,layout[name][1]*11.84]
    file('actor',...xy('actor'),470,365,'Sources/Puffin.webp','image/webp')
    file('cloud',-440,860,345,185,'Sources/Cloud.webp','image/webp')
    nodes.push({id:'request',type:'text',x:xy('request')[0],y:xy('request')[1],width:470,height:248,
      text:[noteField.value.trim(),poseNames[nextPose],study?frameNames.join(' / '):''].filter(Boolean).join('\n\n')})
    connect('actor','request')
    connect('cloud','request')
    for(const [i,btn] of palettes.entries()){
      const id=btn.dataset.palette
      file('sky-'+id,-440,22+i*269,345,228,'Sources/'+id+'.webp','image/webp')
      file('proof-'+id,...xy('proof-'+id),420,284,'Options/'+id+'.png','image/png')
      connect('sky-'+id,'request',captionsBySky[i])
      connect('request','proof-'+id,btn.textContent.trim())
    }
    file('chosen',...xy('chosen'),780,562,text('风铃岛.psd','Windbell.psd'),'image/vnd.adobe.photoshop')
    file('print',2490,55,406,270,'Artwork.png','image/png')
    file('model',2490,624,406,390,stillSources[2],'video/mp4')
    file('sketch',2490,345,406,255,stillSources[0],'image/webp')
    file('drawing',2490,1060,330,450,'Sources/Character.png','image/png')
    file('timeline',3030,348,384,160,text('角色短片.scut','Character film.scut'),'application/x-sparkcrate-cut')
    file('mail',3030,96,384,160,text('风铃岛来信.html','Windbell Mail.html'),'text/html')
    connect('proof-'+scene,'chosen',text('选用','Chosen'))
    connect('chosen','print')
    for(const id of montage?['model','drawing',...choices.map(k=>'proof-'+k)]:['model','sketch','print','drawing'])connect(id,'timeline')
    connect('print','mail')
    return {nodes,edges}
  }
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
  async function png(canvas){
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    return new Uint8Array(await blob.arrayBuffer())
  }
  function downloadBlob(blob,name) {
    const a=document.createElement('a')
    a.download=name
    a.href=URL.createObjectURL(blob)
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  // The print, playable preview and board share the same source controls.
  // Switching views never creates a second copy of the project.
  const views = [...relay.querySelectorAll('[data-view-key]')]
  function showView(view) {
    boardView.dataset.view = view
    for (const button of views) button.setAttribute('aria-pressed', String(button.dataset.viewKey === view))
    if (view !== 'film' && playingFilm) filmState(false)
    if (view === 'board') drawWires()
    if (visible) updateOutputs()
  }
  for (const button of views) button.onclick = () => showView(button.dataset.viewKey)
  pick('[data-show-pair]').onclick = () => {
    showView('pair')
    views[0].focus({preventScroll:true})
    boardView.scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'})
  }
  part('.open-board').addEventListener('click', () => showView('board'))
  for (const button of relay.querySelectorAll('[data-shared-sky]')) {
    button.onclick = () => {
      if (button.dataset.sharedSky !== area.dataset.scene) applyChoice({sky:button.dataset.sharedSky})
    }
  }
  function followViewLink() {
    if (location.hash === '#reel-title') showView('film')
    if (location.hash === '#mail-game-title') showView('pair')
  }
  window.addEventListener('hashchange', followViewLink)
  followViewLink()

  // Capture the current composition, placements and cuts before fetching files.
  const archive=pick('[data-archive]')
  const archiveNote=pick('[data-zip-status]')
  archive.onclick=async()=>{
    if (archive.disabled) return
    if (working || requests.size || desk.hasAttribute('aria-busy')) {
      archiveNote.textContent=text('请等这一笔修改完成后再下载。','Wait for the current edit to finish and try again.')
      return
    }
    archive.disabled=true
    archiveNote.textContent=text('正在浏览器里整理源稿和素材…','Packing the source files in your browser…')
    const scene=area.dataset.scene
    const cut=presentation()
    const boardFile=layoutBoard(scene)
    const layout=study
    const sources=[
      ['Sources/Puffin.webp',bird.img.src],
      ['Sources/Cloud.webp',objects[0].img.src],
      [stillSources[0],pick('[data-sketch]').src],
      [stillSources[2],turntable.src],
      ...scores.map((s,i)=>[sounds[i],s.dataset.scoreSrc]),
      ...skies.map(b=>['Sources/'+b.dataset.sky+'.webp',b.dataset.src])
    ]
    try {
      const files={}
      const pack=async([name,src])=>{
        const response=await fetch(src)
        if (!response.ok) throw Error(name)
        files[name]=new Uint8Array(await response.arrayBuffer())
      }
      const [{zipSync},writer,{sky,items},html]=await Promise.all([
        import(archive.dataset.zipModule),import(formats.dataset.writer),snapshot(),
        standaloneMail(activeRules()),Promise.all(sources.map(pack))
      ])
      const encode=value=>new TextEncoder().encode(value)
      files[text('风铃岛来信.html','Windbell Mail.html')]=encode(html)
      files[text('角色短片.scut','Character film.scut')]=encode(JSON.stringify(cut,null,2))
      files[text('方案对比.canvas','Options.canvas')]=encode(JSON.stringify(boardFile,null,2))
      const doc=compose(sky,items)
      files[text('风铃岛.psd','Windbell.psd')]=writer.encode(doc)
      files['Windbell.png']=await png(doc.canvas)
      const output=document.createElement('canvas')
      output.width=560
      output.height=720
      drawStudy(output,items[1],doc)
      files['Sources/Character.png']=await png(output)
      output.width=1600
      output.height=900
      const ctx=output.getContext('2d')
      ctx.drawImage(doc.canvas,32,32,1600,900,0,0,1600,900)
      files['Artwork.png']=await png(output)
      for(const b of skies){
        const name=b.dataset.sky
        if (name!==scene) putArt(ctx,await getImage(b.dataset.src),withLayout(name,items,layout))
        files['Options/'+name+'.png']=name===scene ? files['Artwork.png'] : await png(output)
      }
      files['Readme.md']=encode(text(
        '# 云端邮差\n\n在 SparkCrate 中打开解压后的 Sky Post 文件夹，保持子目录名称不变。\n\n从 方案对比.canvas 查看三版对比。风铃岛.psd 是选中的七层明信片，Windbell.png 是成品。Artwork.png 是短片采用的无边框画面。\n\n打开 角色短片.scut 继续剪辑。Sources 里有草图、手办转台和两首配乐。想替换镜头，先从改过的稿件导出一份新图，再在时间线上替换对应片段。\n\n在浏览器中打开 风铃岛来信.html 即可离线试玩。游戏包含下载时的角色、背景与规则。各文件都是独立副本。',
        '# Sky Post\n\nOpen the extracted Sky Post folder in SparkCrate. Keep its folder structure intact.\n\nCompare the three options in Options.canvas. Windbell.psd is your seven-layer postcard, Windbell.png is the print and Artwork.png is the shot used in the cut.\n\nOpen Character film.scut to edit the film. Sources includes the sketch, turntable and two scores. To update a shot, export your new artwork and replace the clip on the timeline.\n\nOpen Windbell Mail.html in a browser to play offline. It includes the character, sky and rules at download time. These are independent copies.'
      ))
      // The media is already compressed. Store it directly and keep the
      // download independent of external scripts or a remote packaging service.
      const bytes=zipSync({'Sky Post':files},{level:0})
      downloadBlob(new Blob([bytes],{type:'application/zip'}),'Sky-Post.zip')
      archiveNote.textContent=text('项目已打包。解压后打开 Sky Post 文件夹。','Ready. Unzip and open the Sky Post folder.')
    } catch {
      archiveNote.textContent=text('项目文件未能全部载入，请检查网络并重试。','Could not load all project files. Check your connection and try again.')
    } finally {
      archive.disabled=false
    }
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
