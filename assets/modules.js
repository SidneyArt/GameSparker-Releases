// The public library contains preview copies of the twelve Sea Breeze shots.
// Compare sampled frames locally. Text search uses bilingual clip descriptions.
(() => {
  'use strict'
  const cn = document.documentElement.lang === 'zh-CN'
  const t = (zh, en) => cn ? zh : en
  const library = document.querySelector('.finder')
  const get = selector => library.querySelector(selector)
  const all = selector => Array.from(library.querySelectorAll(selector))
  const choose = (buttons, active) => buttons.forEach(b => b.setAttribute('aria-pressed',String(active === b)))
  const clips = all('[data-clip]')
  const input = get('[data-find]')
  const phrases = all('[data-query]')
  const references = all('[data-reference]')
  const modes = all('[data-method]')
  const video = get('video')
  const play = get('[data-preview-clip]')
  const empty = get('.empty-footage')
  const list = get('.hits')
  let selected, reference = references[0], revision = 0

  function preview(item) {
    choose(clips, item)
    if (selected === item) return
    selected = item
    library.dispatchEvent(new CustomEvent('select-shot',{detail:item}))
    video.pause()
    video.controls = false
    video.removeAttribute('src')
    video.poster = item?.querySelector('img').src || ''
    video.setAttribute('aria-label',item?.querySelector('b').textContent || t('视频素材预览','Clip preview'))
    video.load()
    video.hidden = play.hidden = !item
    empty.hidden = !!item
  }
  function watch() {
    if (!selected) return
    if (video.getAttribute('src')!==selected.dataset.src) {
      video.src = selected.dataset.src
      video.muted = true
    }
    video.controls = true
    if (document.activeElement===play) video.focus({preventScroll:true})
    play.hidden = true
    video.play().catch(() => { if (video.paused && selected) play.hidden = false })
  }
  play.onclick = watch
  for (const item of clips) item.onclick = () => { preview(item); watch() }
  new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting) video.pause()
  }).observe(video)
  function results(ordered) {
    const row = ordered.slice(0,3)
    for (const item of clips) item.hidden = !row.includes(item)
    for (const item of row) list.append(item)
    get('[data-hits]').textContent = row.length ? t('显示 '+row.length+' 个镜头','Showing '+row.length+' clips') : ''
    library.removeAttribute('aria-busy')
    preview(row[0])
  }
  const textOf = item => (item.querySelector('b').textContent+' '+item.dataset.terms).toLowerCase()
  const tokens = value => {
    const units = value.toLowerCase().match(/[a-z0-9]+|[\u4e00-\u9fff]+/g) || []
    const keys = new Map()
    for (const s of units) {
      if (/^[a-z0-9]/.test(s)) {
        if (!/^(the|in|on|at|to|of|and|is|a|an|for|with|from|by|my)$/.test(s)) keys.set(s,4)
      } else {
        for (let i=0;i<s.length;i++) {
          if (!'一的在个有是了着我找和从下里'.includes(s[i])) keys.set(s[i],1)
          if (i+1<s.length) keys.set(s.slice(i,i+2),5)
        }
      }
    }
    return keys
  }
  function search() {
    revision++
    const query = input.value.trim()
    const terms = tokens(query)
    choose(phrases,phrases.find(b=>b.dataset.query===query))
    const candidates = clips.map(item=>{
      const name = textOf(item)
      const words = new Set(name.split(/\s+/))
      let score = name.includes(query) ? 20 : 0
      for (const [term,weight] of terms) if (/^[a-z0-9]/.test(term) ? words.has(term) : name.includes(term)) score+=weight
      return {item,score}
    })
    results(candidates.filter(c=>c.score>0).sort((a,b)=>b.score-a.score).map(c=>c.item))
  }
  // Five frames per clip, sampled at 1 Hz. Keep the user's image in the browser.
  const own = get('[data-pick-image]')
  const picker = get('input[type=file]')
  const error = get('.image-error')
  const frames = get('[data-frames]')
  let index
  function loadIndex() {
    return index ??= fetch(frames.dataset.frames).then(response=>{
      if (!response.ok) throw Error('frames')
      return response.json()
    }).catch(e=>{index=null;throw e})
  }
  function gridOf(image) {
    const canvas = document.createElement('canvas')
    canvas.width=10
    canvas.height=6
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,0,0,10,6)
    return ctx.getImageData(0,0,10,6).data.filter((_,i)=>i%4!==3)
  }
  function distance(a,b) {
    let sum=0
    for(let i=0;i<a.length;i++) sum+=(a[i]-b[i])**2
    return sum
  }
  async function similar(button,file) {
    const id = ++revision
    library.setAttribute('aria-busy','true')
    error.hidden=true
    try {
      let image=button.querySelector('img')
      if (file) {
        if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type) || file.size>16*1024*1024) {
          error.textContent=t('请选择 16 MB 以内的 JPG、PNG、WebP 或 AVIF 图片。','Choose a JPG, PNG, WebP or AVIF up to 16 MB.')
          error.hidden=false
          return
        }
        const bitmap=await createImageBitmap(file,{resizeWidth:320,resizeHeight:180,resizeQuality:'high'})
        try {
          if (id!==revision) return
          const preview=document.createElement('canvas')
          preview.width=320
          preview.height=180
          preview.getContext('2d').drawImage(bitmap,0,0)
          image.src=preview.toDataURL('image/jpeg',.9)
          image.hidden=false
          own.querySelector('svg').setAttribute('hidden','')
        } finally {bitmap.close()}
      }
      image.loading='eager'
      const [data]=await Promise.all([loadIndex(),image.decode()])
      if (id!==revision) return
      const source=gridOf(image)
      const found=clips.map(item=>{
        const samples=data[item.dataset.clip]
        return {item,distance:Math.min(...samples.map(frame=>distance(source,frame)))}
      })
      reference=button
      choose([...references,own],button)
      results(found.sort((a,b)=>a.distance-b.distance).map(c=>c.item))
    } catch {
      if (id!==revision) return
      error.hidden=false
      error.textContent=t('无法读取画面，请换一张图或重试。','Could not load the image. Try again or select another one.')
    } finally {
      if (id===revision) library.removeAttribute('aria-busy')
    }
  }
  function modeFor(key) {
    choose(modes,modes.find(mode=>mode.dataset.method===key))
    for (const pane of all('[data-query-kind]')) pane.hidden=pane.dataset.queryKind!==key
  }
  for (const mode of modes) mode.onclick=()=>{
    modeFor(mode.dataset.method)
    if (mode.dataset.method==='text') search()
    else similar(reference)
  }
  function pick(file) {
    if (!file) return
    modeFor('image')
    similar(own,file)
  }
  own.onclick=()=>picker.click()
  picker.onchange=()=>{pick(picker.files[0]);picker.value=''}
  library.addEventListener('paste',e=>{
    const file=e.clipboardData?.files[0]
    if (!file) return
    e.preventDefault()
    pick(file)
  })
  library.addEventListener('dragover',e=>{
    if (e.dataTransfer.types.includes('Files')) e.preventDefault()
  })
  library.addEventListener('drop',e=>{
    if (!e.dataTransfer.files.length) return
    e.preventDefault()
    pick(e.dataTransfer.files[0])
  })
  input.oninput=search
  for (const button of phrases) button.onclick=()=>{ input.value=button.dataset.query;search() }
  for (const button of references) button.onclick=()=>similar(button)
  search()

  // The diagram is also the document. Export follows the current node positions.
  const board = document.querySelector('.pinboard')
  const grid = board.querySelector('.graph')
  const narrow = matchMedia('(max-width:760px)')
  const svg = grid.querySelector('svg')
  const cards = Array.from(grid.querySelectorAll('[data-node]'))
  const node = key => cards.find(card=>card.dataset.node===key)
  const tabs = Array.from(board.querySelectorAll('[data-line]'))
  const edges = [
    ['note','study','shared'], ['study','views','shared'],
    ['views','clay','model'], ['clay','model','model'],
    ['views','flight','print'], ['flight','print','print']
  ].map(([from,to,path])=>{
    const wire = document.createElementNS(svg.namespaceURI,'path')
    wire.dataset.path=path
    svg.append(wire)
    return {from,to,wire}
  })
  function sides(a,b) {
    const vertical = narrow.matches ? a!=='note' : a==='note'
    const low = vertical && node(a).offsetTop > node(b).offsetTop
    if (vertical) return low ? ['top','bottom'] : ['bottom','top']
    const right = node(a).offsetLeft > node(b).offsetLeft
    return right ? ['left','right'] : ['right','left']
  }
  function port(el, side) {
    return [el.offsetLeft + el.offsetWidth * ({left:0,right:1}[side] ?? .5),
            el.offsetTop + el.offsetHeight * ({top:0,bottom:1}[side] ?? .5)]
  }
  function draw() {
    for (const {from,to,wire} of edges) {
      const [out,into] = sides(from,to)
      const [x,y] = port(node(from),out)
      const [u,v] = port(node(to),into)
      const h = (x+u)/2, k=(y+v)/2
      const curve = out==='top'||out==='bottom' ? `${x},${k} ${u},${k}` : `${h},${y} ${h},${v}`
      wire.setAttribute('d',`M${x} ${y} C${curve} ${u},${v}`)
    }
  }
  const observer = new ResizeObserver(draw)
  for (const el of [grid,...cards]) observer.observe(el)
  function focusPath(key) {
    grid.dataset.route=key
    choose(tabs,tabs.find(b=>b.dataset.line===key))
  }
  for (const tab of tabs) tab.onclick=()=>focusPath(tab.dataset.line)
  function move(card,x,y) {
    const w=grid.clientWidth,h=grid.clientHeight
    card.style.left=100*Math.max(0,Math.min(w-card.offsetWidth,x))/w+'%'
    card.style.top=100*Math.max(0,Math.min(h-card.offsetHeight,y))/h+'%'
    draw()
  }
  for (const card of cards) {
    const handle=card.querySelector('.pin-handle')
    let drag
    handle.onpointerdown=e=>{
      if (e.button!==0 || !e.isPrimary) return
      drag={x:e.clientX-card.offsetLeft,y:e.clientY-card.offsetTop}
      card.classList.add('moving')
      handle.setPointerCapture(e.pointerId)
    }
    handle.onpointermove=e=>{
      if (drag && handle.hasPointerCapture(e.pointerId)) move(card,e.clientX-drag.x,e.clientY-drag.y)
    }
    handle.onlostpointercapture=()=>{drag=null;card.classList.remove('moving')}
    handle.onkeydown=e=>{
      const step={ArrowUp:[0,-12],ArrowDown:[0,12],ArrowLeft:[-12,0],ArrowRight:[12,0]}[e.key]
      if (!step) return
      e.preventDefault()
      move(card,card.offsetLeft+step[0],card.offsetTop+step[1])
    }
    handle.onclick=e=>{if(!e.detail) focusPath(card.dataset.path==='shared'?'all':card.dataset.path)}
  }
  function arrange() {
    for (const card of cards) {card.style.left='';card.style.top=''}
    draw()
  }
  board.querySelector('[data-arrange]').onclick=()=>{arrange();focusPath('all')}
  narrow.addEventListener('change',arrange)
  const prints=Array.from(board.querySelectorAll('[data-art]'))
  const card = node('print').querySelector('.sheet')
  for (const item of prints) item.onclick=()=>{
    choose(prints,item)
    card.href=card.querySelector('img').src=item.dataset.image
    card.dataset.title=card.querySelector('img').alt=item.dataset.name
  }
  draw()
  const save=board.querySelector('[data-get-board]')
  const notice=board.querySelector('.board-note')
  save.onclick=async()=>{
    if (save.disabled) return
    save.disabled=true
    notice.hidden=false
    notice.textContent=t('正在打包白板与模型…','Preparing the board and model…')
    const files={}
    const scale=Math.max(1.8,320/node('views').offsetWidth)
    const nodes=cards.map(item=>{
      const id=item.dataset.node
      const box={id,x:Math.round(item.offsetLeft*scale),y:Math.round(item.offsetTop*scale),
        width:Math.round(item.offsetWidth*scale),height:Math.round(item.offsetHeight*scale)}
      if(id==='note') return {...box,type:'text',text:item.querySelector('p').textContent}
      const mesh=id==='model'
      const src=mesh?item.querySelector('[data-file]').dataset.file:item.querySelector('.sheet').href
      const file='Art/'+new URL(src,location.href).pathname.split('/').pop()
      files[file]=src
      return {...box,type:'file',file,mime:mesh?'model/gltf-binary':'image/webp'}
    })
    const connections=edges.map(({from,to})=>{
      const [fromSide,toSide]=sides(from,to)
      return {id:from+'-'+to,fromNode:from,toNode:to,fromSide,toSide}
    })
    for (const button of prints) files['Art/'+button.dataset.art+'.webp']=button.dataset.image
    try {
      const {zipSync}=await import(save.dataset.zipModule)
      const contents={}
      await Promise.all(Object.entries(files).map(async ([key,path])=>{
        const response=await fetch(path)
        if(!response.ok)throw Error(key)
        contents[key]=new Uint8Array(await response.arrayBuffer())
      }))
      contents[t('云端邮差.canvas','Sky Post.canvas')]=new TextEncoder().encode(JSON.stringify({nodes,edges:connections},null,2))
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([zipSync({'Sky Post':contents},{level:0})],{type:'application/zip'}))
      link.download='Sky-Post-Board.zip'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      notice.hidden=true
    } catch {
      notice.textContent=t('下载未完成，请重试。','Could not download the files. Try again.')
    } finally { save.disabled=false }
  }
})()
