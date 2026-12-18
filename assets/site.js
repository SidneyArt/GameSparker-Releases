(() => {
  'use strict'
  const $ = (selector, node = document) => node.querySelector(selector)
  const all = selector => Array.from(document.querySelectorAll(selector))
  const zh = document.documentElement.lang === 'zh-CN'
  const t = (en, cn) => zh ? cn : en
  document.body.classList.add('enhanced')

  const film = $('#film')
  if (film) {
    const choices = all('[data-cut]')
    for (const button of choices) button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return
      const playing = !film.paused
      film.pause()
      film.removeAttribute('poster')
      film.preload = 'metadata'
      film.src = '/media/sea-' + button.dataset.cut + '.mp4'
      film.setAttribute('aria-label', button.getAttribute('aria-label') || button.textContent)
      film.replaceChildren()
      if (button.dataset.cut === 'voice') {
        const track = document.createElement('track')
        track.kind = 'subtitles'
        track.src = '/media/sea-voice-' + t('en', 'zh') + '.vtt'
        track.srclang = t('en', 'zh')
        track.label = t('English', '简体中文')
        track.default = !zh
        film.append(track)
      }
      for (const option of choices) option.setAttribute('aria-pressed', String(option === button))
      $('.cut-description').textContent = button.dataset.description
      film.dispatchEvent(new CustomEvent('cutchange', { detail:{button, playing} }))
      if (playing) film.play().catch(() => { film.controls = true })
    })
  }

  const spread = $('.spread')
  if (spread) {
    const link = $('.plate', spread)
    const image = $('img', link)
    const toggles = all('[data-lighting]')
    const group = $('.day-switch',spread)
    group.hidden=false
    let current=0
    function switchSky(button){
      const id=++current
      const shot=new Image()
      const next=button.dataset.lighting
      if (image.getAttribute('src')===next){ group.removeAttribute('aria-busy');return }
      group.setAttribute('aria-busy','true')
      shot.onload=()=>{
        if(id!==current)return
        group.removeAttribute('aria-busy')
        image.src=next
        image.alt=button.dataset.description
        link.href=next
        link.dataset.title=button.dataset.caption
        link.setAttribute('aria-label',t('Enlarge · ','放大查看 · ')+button.dataset.caption)
        for(const toggle of toggles)toggle.setAttribute('aria-pressed',String(button===toggle))
      }
      shot.onerror=()=>{ if(id===current)group.removeAttribute('aria-busy') }
      shot.src=next
    }
    toggles.forEach(button=>button.addEventListener('click',()=>switchSky(button)))
  }

  const header = $('.top')
  const trigger = $('.menu-trigger')
  const toggleNav = open => {
    header.classList.toggle('mobile-open', open)
    trigger.setAttribute('aria-expanded', String(open))
  }
  trigger.addEventListener('click', () => toggleNav(!header.classList.contains('mobile-open')))
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) toggleNav(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('mobile-open')) {
      toggleNav(false)
      trigger.focus()
    }
  })
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) toggleNav(false)
  })
  window.matchMedia('(max-width:890px)').addEventListener('change', () => toggleNav(false))

  const theme = $('.theme-control')
  if (theme) {
    const chooseTheme = light => {
      document.body.classList.toggle('reading-light', light)
      all('img[data-dark]').forEach(image => {
        const src = light ? image.dataset.light : image.dataset.dark
        image.src = src
        image.closest('a').href = src
      })
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#fafaf8' : '#17181a')
      theme.setAttribute('aria-pressed', String(light))
      theme.title = light ? t('Switch to dark mode', '切换到深色模式') : t('Switch to light mode', '切换到浅色模式')
    }
    let pref
    try { pref = localStorage.getItem('gs-guide-theme') } catch {}
    chooseTheme(pref ? pref === 'light' : !document.body.classList.contains('manual') || matchMedia('(prefers-color-scheme:light)').matches)
    theme.addEventListener('click', () => {
      const light = !document.body.classList.contains('reading-light')
      chooseTheme(light)
      try { localStorage.setItem('gs-guide-theme', light ? 'light' : 'dark') } catch {}
    })
    const manual = document.body.classList.contains('manual')
    const links = all(manual ? '.section-links a' : '.navlinks a[href*="#"]')
    const anchors = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))))
    const progress = $('.read-progress')
    let pending = false
    function updateMarker() {
      pending = false
      header.classList.toggle('scrolled', scrollY > 4)
      const edge = header.offsetHeight + 80
      let current = -1
      anchors.forEach((anchor,i) => {
        if(anchor && anchor.getBoundingClientRect().top <= edge) current = i
      })
      if (!manual && $('#tools').getBoundingClientRect().top <= edge && $('#templates').getBoundingClientRect().top > edge) current = -1
      links.forEach((link,i) => {
        if(i===current) link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      })
      if (progress) progress.style.scale = Math.min(1, scrollY / Math.max(1,document.documentElement.scrollHeight-innerHeight))+' 1'
    }
    function request() {
      if(!pending) requestAnimationFrame(updateMarker)
      pending = true
    }
    window.addEventListener('scroll',request,{passive:true})
    window.addEventListener('resize',request)
    updateMarker()
  }

  const previewGroups = all('[data-tabs]').map(group => {
    const list = $('[data-tablist]', group)
    const tabs = Array.from(list.querySelectorAll('[data-tab]'))
    const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)))
    const enlarge = $('[data-enlarge]', group)
    const vertical = matchMedia('(min-width:901px)')
    const inside = $('.inside',group)
    const close = $('.shut',group)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let choice
    function dismiss() {
      inside.hidden = true
      tabs.forEach(tab => tab.removeAttribute('aria-selected'))
      tabs[choice ?? 0].focus({preventScroll:true})
      group.scrollIntoView({block:'nearest'})
      history.replaceState(null,'','#features')
      updateLanguage()
    }
    close?.addEventListener('click', dismiss)
    inside?.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => {
      tabs[(choice + Number(button.dataset.step) + tabs.length) % tabs.length].click()
    }))
    if(inside && close) group.addEventListener('keydown',e => {
      if(e.key==='Escape' && !inside.hidden) { e.preventDefault(); dismiss() }
    })
    const orientation = () => list.setAttribute('aria-orientation',vertical.matches && !group.hasAttribute("data-inline") ? 'vertical' : 'horizontal')
    list.setAttribute('role','tablist')
    orientation()
    vertical.addEventListener('change',orientation)
    const current = () => panels.find(panel => !panel.hidden)
    const activate = (index, navigate = false) => {
      choice = index
      if (inside) {
        $('.tour-head strong', inside).textContent = $('.study-label', tabs[index]).textContent.trim()
        inside.hidden=false
      }
      tabs.forEach((tab,i) => {
        const selected = index === i
        tab.setAttribute('aria-selected',String(selected))
        tab.tabIndex = selected ? 0 : -1
        const hint = document.getElementById(tab.id+'-hint')
        if (hint) hint.hidden = !selected
        panels[i].hidden = !selected
        const frame = panels[i].querySelector("iframe[data-src]")
        if (selected && frame && !frame.hasAttribute("src")) frame.src = frame.dataset.src
      })
      if (enlarge) enlarge.href = $('[data-preview]',panels[index]).href
      const shown=panels[index]
      if (!motion.matches && navigate) shown.animate([{opacity:.25,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:230,easing:'ease-out'})
      if (inside && navigate && !group.hasAttribute("data-open")) {
        const box = inside.getBoundingClientRect()
        const headerY = header.offsetHeight
        const remaining = innerHeight - headerY
        const top = Math.max(headerY+16, headerY+(remaining-box.height)/2)
        if (box.bottom > innerHeight || box.top < headerY) window.scrollTo({top:scrollY+box.top-top,behavior:motion.matches?'instant':'smooth'})
      }
    }
    tabs.forEach((tab,i) => {
      tab.setAttribute('role','tab')
      tab.setAttribute('aria-controls',panels[i].id)
      panels[i].setAttribute('role','tabpanel')
      panels[i].setAttribute('aria-labelledby',tab.id)
      const label = $('.step-label',tab)
      if (label){
        label.id = tab.id+'-label'
        tab.setAttribute('aria-labelledby',label.id)
        panels[i].setAttribute('aria-describedby',tab.id+'-hint')
      }
      tab.addEventListener('click',e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        activate(i,true)
        history.replaceState(null,'',tab.hash)
        updateLanguage()
      })
      tab.addEventListener('keydown',e => {
        const count = tabs.length
        const prev = (i+count-1)%count, next = (i+1)%count
        const keys = {Home:0, End:count-1, ' ':i, ArrowLeft:prev, ArrowRight:next}
        if(vertical.matches && !group.hasAttribute("data-inline")) Object.assign(keys,{ArrowUp:prev,ArrowDown:next})
        if(!Object.hasOwn(keys,e.key)) return
        e.preventDefault()
        const target = tabs[keys[e.key]]
        target.focus({preventScroll:true})
        target.click()
      })
    })
    enlarge?.addEventListener('click',e => {
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || typeof HTMLDialogElement === 'undefined')return
      e.preventDefault()
      $('[data-preview]',current()).click()
    })
    if(!inside || group.hasAttribute("data-open")) activate(Number(group.dataset.default || 0))
    else {
      tabs.forEach((tab,i)=>{ tab.tabIndex = i ? -1 : 0 })
      panels.forEach(panel=>{ panel.hidden=true })
    }
    return {group,panels,activate}
  })
  function updateLanguage(){
    if (!previewGroups.length) {
      const project = $('.project-index a[href="' + CSS.escape(location.hash) + '"]')
      all('[data-lang]').forEach(a => { a.hash = project?.hash || '' })
      return
    }
    const section = ['#demo-farm','#demo-match','#explore','#features','#campaign','#workspace','#case','#templates','#faq','#editing','#stories','#picture','#tools','#editions','#loft'].includes(location.hash) ||
       previewGroups.some(g=>g.panels.some(p=>'#'+p.id===location.hash)) ? location.hash : ''
    all('[data-lang]').forEach(a=>a.hash=section)
  }
  function followHash(){
    if (!previewGroups.length) return updateLanguage()
    const old = {'#feature-image':'#feature-assets','#feature-bot':'#feature-studio','#feature-model':'#feature-assets','#feature-panels':'#feature-assets'}
    const hash = old[location.hash] || location.hash
    previewGroups.forEach(({group,panels,activate})=>{
      const index = panels.findIndex(p=>'#'+p.id===hash)
      if(index<0)return
      const fold=group.closest("details")
      if (fold) fold.open=true
      activate(index)
      const target = $('.inside',group) || group
      target.scrollIntoView({block:'start',behavior:'instant'})
    })
    updateLanguage()
  }
  const initialSection=location.hash
  followHash()
  window.addEventListener('pageshow',e=>{
    if(!e.persisted && initialSection && location.hash===initialSection) requestAnimationFrame(followHash)
  },{once:true})
  window.addEventListener('hashchange',followHash)
  const compare = $('.compare input')
  if(compare){
    const setPosition=()=>compare.parentElement.style.setProperty('--split',compare.value+'%')
    compare.addEventListener('input',setPosition)
    setPosition()
  }
  const expand = $('[data-expand]')
  if(expand){
    const extra = document.getElementById(expand.getAttribute('aria-controls'))
    extra.hidden = true
    expand.addEventListener('click',()=>{
      extra.hidden = !extra.hidden
      expand.setAttribute('aria-expanded',String(!extra.hidden))
      expand.firstChild.nodeValue=extra.hidden?t('All templates','查看全部模板'):t('Show fewer','收起模板')
      const first = extra.querySelector('.sample')
      if (!extra.hidden && first.getBoundingClientRect().top > innerHeight * .78) {
        first.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
      }
    })
  }

  const viewer = $('#viewer')
  if (viewer && typeof viewer.showModal==='function') {
    const stage = $('.viewer-stage',viewer)
    const image = $('img',stage)
    const nav = $('.viewer-nav',viewer)
    const detail = $('.viewer-detail',viewer)
    const zoom = $('[data-zoom]',viewer)
    const fit = t('Fit image','适应窗口')
    const actual = t('Actual size','原图尺寸')
    let opener, collection = [], index = 0, revision = 0

    function clear() {
      revision++
      const movie = $('video',stage)
      if(movie) {
        movie.pause()
        movie.removeAttribute('src')
        movie.load()
        movie.remove()
      }
      image.hidden=false
      image.className=''
      image.removeAttribute('src')
      zoom.hidden=true
      zoom.title=actual
      zoom.setAttribute('aria-label',actual)
      zoom.setAttribute('aria-pressed','false')
      $('span',zoom).textContent='1:1'
      stage.classList.remove('open-grid')
      detail.replaceChildren()
      viewer.scrollTop=stage.scrollLeft=stage.scrollTop=0
    }
    function zoomAt() {
      if(zoom.hidden) return
      const full=image.classList.toggle('full')
      zoom.setAttribute('aria-pressed',String(full))
      zoom.title=full?fit:actual
      zoom.setAttribute('aria-label',zoom.title)
      $('span',zoom).textContent=full?t('Fit','适应'):'1:1'
      stage.scrollLeft=full?(image.clientWidth-stage.clientWidth)/2:0
      stage.scrollTop=full?(image.clientHeight-stage.clientHeight)/2:0
    }
    function measure() {
      if(!image.naturalWidth || image.classList.contains('full'))return
      zoom.hidden = image.clientWidth >= image.naturalWidth
    }
    function link(label,url,extra='') {
      const a = document.createElement('a')
      a.href=url
      a.textContent=label
      a.className=('more '+extra).trim()
      detail.append(a)
      return a
    }
    async function show(a) {
      clear()
      index=collection.indexOf(a)
      const token=revision
      const d=a.dataset
      $('#viewer-title').textContent=d.title
      image.alt=d.alt||$('img',a)?.alt||d.title
      viewer.classList.toggle('example-popup',Boolean(d.detail))
      if (d.story) {
        const text=document.createElement('p')
        text.textContent=d.story
        detail.append(text)
      }
      if(d.detail){
        const p=document.createElement('p')
        p.textContent=d.detail
        detail.append(p)
        link(t('View guide →','查看操作步骤 →'),d.url)
      }
      if(d.play){
        const play=link(t(d.play.includes('/sky-post/')?'Play in browser ↗':'Play in Chinese ↗','打开试玩 ↗'),d.play,'play-now')
        play.target='_blank'
        play.rel='noopener'
      }
      if (d.sourceProject) {
        const project = $('[data-project="'+d.sourceProject+'"]')
        const jump = link(t('Try ','试试') + project.getAttribute('aria-label') + ' →','#workspace','play-now')
        jump.onclick = event => {
          event.preventDefault()
          viewer.close()
          project.click()
          project.focus({preventScroll:true})
          $('#workspace').scrollIntoView({block:'start'})
        }
      }
      if('sample' in d) link(t('Save a copy ↓','保存副本 ↓'),a.href,'save-sample').download=d.title+'.webp'
      if(d.proof){
        const psd=$('[data-psd="'+d.proof+'"]')
        link(t('Download layered PSD ↓','下载分层 PSD ↓'),psd.href,'save-sample').download=psd.download
      }
      if(!viewer.open)viewer.showModal()
      if('film' in d){
        image.hidden=true
        const movie=document.createElement('video')
        movie.controls=movie.playsInline=true
        movie.preload='none'
        movie.poster=d.poster || $('img',a)?.src || $('.room-image img')?.src || ''
        movie.src=a.href
        movie.setAttribute('aria-label',d.title)
        stage.append(movie)
        if (d.poster) movie.play().catch(() => {})
      }else if(d.proof && $('img[hidden]',a)){
        const planes=[...a.querySelectorAll('img:not([hidden])')]
        const sheet=document.createElement('canvas')
        sheet.width=Number(d.width)
        sheet.height=Number(d.height)
        const pen=sheet.getContext('2d')
        stage.classList.add('open-grid')
        await Promise.all(planes.map(layer=>layer.decode().catch(()=>{})))
        if(!viewer.open||token!==revision)return
        for(const layer of planes) if(layer.naturalWidth)pen.drawImage(layer,0,0,sheet.width,sheet.height)
        image.src=sheet.toDataURL('image/png')
      }else image.src=a.href
    }
    function step(by) {
      if(collection.length>1)show(collection[(index+by+collection.length)%collection.length])
    }
    all('a[data-preview]').forEach(a=>a.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
      e.preventDefault()
      opener=a
      const group=a.closest('.cabinet-grid,.hits,.samples,.source-pair,.artboards,.scene-pair,#book')
      collection=group?[...group.querySelectorAll('a[data-preview]')].filter(item=>item.dataset.story || item.getClientRects().length):[]
      nav.hidden=collection.length<2
      show(a)
    }))
    image.addEventListener('load',measure)
    new ResizeObserver(measure).observe(image)
    zoom.addEventListener('click',zoomAt)
    $('[data-prev]',nav).addEventListener('click',()=>step(-1))
    $('[data-next]',nav).addEventListener('click',()=>step(1))
    $('[data-close]',viewer).addEventListener('click',()=>viewer.close())
    viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
    viewer.addEventListener('close',()=>{
      const page=collection[index]
      if (page?.dataset.story && page !== opener) {
        page.dispatchEvent(new Event('readpage', {bubbles:true}))
        opener=page
      }
      clear()
      collection=[]
      opener?.focus({preventScroll:true})
    })
    viewer.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='VIDEO')return
      const full=image.classList.contains('full')
      if(!full&&['ArrowLeft','ArrowRight'].includes(e.key)&&!nav.hidden) {
        e.preventDefault()
        step(e.key==='ArrowRight'?1:-1)
      }else if(['+','=','-'].includes(e.key)){
        e.preventDefault()
        if((e.key==='-')===full)zoomAt()
      }else if(full&&/^Arrow/.test(e.key)){
        e.preventDefault()
        const offset=({ArrowDown:[0,90],ArrowUp:[0,-90],ArrowLeft:[-90,0],ArrowRight:[90,0]})[e.key]
        stage.scrollBy(...offset)
      }
    })
    let swipe, touch
    image.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0 || e.pointerType==='touch'||!image.classList.contains('full'))return
      swipe={x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop}
      image.setPointerCapture(e.pointerId)
      image.classList.add('panning')
    })
    image.addEventListener('pointermove',e=>{
      if(!swipe||!image.hasPointerCapture(e.pointerId))return
      stage.scrollTo(swipe.left+swipe.x-e.clientX,swipe.top+swipe.y-e.clientY)
    })
    image.addEventListener('lostpointercapture',()=>{swipe=null;image.classList.remove('panning')})
    image.addEventListener('touchstart',e=>{
      touch=!image.classList.contains('full') && e.touches.length===1 ? e.touches[0]:null
    },{passive:true})
    image.addEventListener('touchend',e=>{
      if(!touch)return
      const finger=e.changedTouches[0], dx=finger.clientX-touch.clientX, dy=finger.clientY-touch.clientY
      if(Math.abs(dx)>Math.max(45,1.65*Math.abs(dy)))step(dx<0?1:-1)
      touch=null
    },{passive:true})
  }

  all('img[src$=".gif"]').forEach(img => {
    const button = document.createElement('button')
    button.className = 'playback'
    button.type = 'button'
    const still = document.createElement('canvas')
    still.width = Number(img.getAttribute('width'))
    still.height = Number(img.getAttribute('height'))
    still.setAttribute('role', 'img')
    still.setAttribute('aria-label', img.alt)
    const drawFrame = () => {
      if (img.naturalWidth && img.hidden) still.getContext('2d').drawImage(img, 0, 0, still.width, still.height)
    }
    const setPaused = paused => {
      img.hidden = paused
      still.hidden = !paused
      button.textContent = paused ? t('Play GIF', '播放动图') : t('Pause GIF', '暂停动图')
      if (paused) {
        img.loading = 'eager'
        drawFrame()
      }
    }
    img.after(still)
    const frame = img.closest('.framed')
    if (frame) frame.parentElement.append(button)
    else still.after(button)
    img.addEventListener('load', drawFrame)
    button.addEventListener('click', () => setPaused(!img.hidden))
    setPaused(matchMedia('(prefers-reduced-motion:reduce)').matches)
  })

  // HTML points to the verified installer from the site build. Prefer the newest public Windows release when available.
  if ($('[data-download]')) {
    const slug = 'SidneyArt/SparkCrate-Releases'
    const releases = 'https://github.com/' + slug + '/releases'
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), 6500)
    fetch('https://api.github.com/repos/' + slug + '/releases/latest', {
      credentials: 'omit', signal: abort.signal, referrerPolicy: 'no-referrer'
    }).then(r => {
      if (!r.ok) throw Error('Release unavailable')
      return r.json()
    }).then(data => {
      const tag = data.tag_name
      if (data.draft !== false || data.prerelease !== false || typeof tag !== 'string' ||
          !/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag) || !Array.isArray(data.assets)) return
      const file = 'SparkCrate-Setup-' + tag.slice(1) + '.exe'
      const url = releases + '/download/' + tag + '/' + file
      const asset = data.assets.find(a => a.name === file && a.browser_download_url === url &&
        a.state === 'uploaded' && Number.isSafeInteger(a.size) && a.size > 0)
      if (!asset) return
      all('[data-download]').forEach(a => { a.href = url })
      all('[data-version]').forEach(a => {
        a.textContent = tag
        a.href = releases + '/tag/' + tag
      })
      all('[data-size]').forEach(el => {
        el.textContent = (asset.size / 1048576).toFixed(1) + ' MiB'
        el.hidden = false
      })
    }).catch(() => {}).finally(() => clearTimeout(timer))
  }
})()
