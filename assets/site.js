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
      if (playing) film.play().catch(() => {})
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
  window.matchMedia('(max-width:790px)').addEventListener('change', () => toggleNav(false))

  const theme = $('.theme-control')
  if (theme) {
    const chooseTheme = light => {
      document.body.classList.toggle('reading-light', light)
      all('img[data-dark]').forEach(image => {
        const src = light ? image.dataset.light : image.dataset.dark
        image.src = src
        image.closest('a').href = src
      })
      theme.setAttribute('aria-pressed', String(light))
      theme.title = light ? t('Read in dark mode', '切换到深色阅读') : t('Read in light mode', '切换到浅色阅读')
    }
    let pref
    try { pref = localStorage.getItem('gs-guide-theme') } catch {}
    chooseTheme(pref ? pref === 'light' : matchMedia('(prefers-color-scheme:light)').matches)
    theme.addEventListener('click', () => {
      const light = !document.body.classList.contains('reading-light')
      chooseTheme(light)
      try { localStorage.setItem('gs-guide-theme', light ? 'light' : 'dark') } catch {}
    })
    const headings = all('article h2')
    const links = all('.section-links a')
    const updateMarker = () => {
      const offset = header.getBoundingClientRect().bottom + 64
      const selected = headings.filter(h => h.getBoundingClientRect().top <= offset).pop()
      links.forEach((a, i) => {
        if (headings[i] === selected) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    }
    window.addEventListener('scroll', updateMarker, {passive:true})
    updateMarker()
  }

  const previewGroups = all('[data-tabs]').map(group => {
    const list = $('[data-tablist]', group)
    const tabs = Array.from(list.querySelectorAll('[data-tab]'))
    const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)))
    const enlarge = $('[data-enlarge]', group)
    const vertical = matchMedia('(min-width:901px)')
    const orientation = () => list.setAttribute('aria-orientation',vertical.matches && !group.hasAttribute("data-inline") ? 'vertical' : 'horizontal')
    list.setAttribute('role','tablist')
    orientation()
    vertical.addEventListener('change',orientation)
    const current = () => panels.find(panel => !panel.hidden)
    const activate = index => {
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
        activate(i)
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
    activate(Number(group.dataset.default || 0))
    return {group,panels,activate}
  })
  function updateLanguage(){
    if (!previewGroups.length) {
      const project = $('.project-index a[href="' + CSS.escape(location.hash) + '"]')
      all('[data-lang]').forEach(a => { a.hash = project?.hash || '' })
      return
    }
    const section = ['#explore','#features','#workspace','#case','#templates','#faq','#editing','#stories','#tools','#editions','#loft'].includes(location.hash) ||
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
      group.scrollIntoView({block:'start',behavior:'instant'})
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
      if(!extra.hidden && extra.getBoundingClientRect().top>innerHeight*.78){
        extra.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
      }
    })
  }

  const viewer = $('#viewer')
  if(viewer && typeof viewer.showModal === 'function'){
    const image = $('.viewer-stage img',viewer)
    const detail = $('.viewer-detail',viewer)
    const zoom = $('[data-zoom]',viewer)
    const stage = image.parentElement
    const prompt = t('View at actual size','原图尺寸'), fit = t('Fit image','适应窗口')
    const zoomAt = (x=.5,y=.5) => {
      if(zoom.hidden) return
      const full = image.classList.toggle('full')
      zoom.setAttribute('aria-pressed',String(full))
      zoom.title = full?fit:prompt
      zoom.setAttribute('aria-label',zoom.title)
      stage.scrollLeft = full?image.clientWidth*x - stage.clientWidth/2:0
      stage.scrollTop = full?image.clientHeight*y - stage.clientHeight/2:0
    }
    const measure = () => {
      if(!image.naturalWidth || image.classList.contains('full'))return
      zoom.hidden = image.clientWidth >= image.naturalWidth
      image.classList.toggle('can-zoom',!zoom.hidden)
    }
    image.addEventListener('load',measure)
    window.addEventListener('resize',()=>{ if(viewer.open)measure() })
    zoom.addEventListener('click',()=>zoomAt())
    image.addEventListener('click',e=>{
      const r=image.getBoundingClientRect()
      zoomAt((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
    })
    $('[data-close]',viewer).addEventListener('click',()=>viewer.close())
    viewer.addEventListener('click',e=>{
      if(e.target===viewer||e.target===stage)viewer.close()
    })
    viewer.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return
      if(e.key==='+'||e.key==='='||e.key==='-'){
        e.preventDefault()
        if((e.key==='-')===image.classList.contains('full')) zoomAt()
      }else if(image.classList.contains('full') && /^Arrow/.test(e.key)){
        e.preventDefault()
        const offset = ({ArrowDown:[0,90],ArrowUp:[0,-90],ArrowLeft:[-90,0],ArrowRight:[90,0]})[e.key]
        stage.scrollBy(...offset)
      }
    })
    viewer.addEventListener('close',()=>{
      const movie = $('video', stage)
      if (movie) {
        movie.pause()
        movie.removeAttribute('src')
        movie.load()
        movie.remove()
      }
      image.previewKey=null
      image.hidden=false
      image.className=''
      image.removeAttribute('src')
      zoom.hidden=true
      zoom.title=prompt
      zoom.setAttribute('aria-label',prompt)
      zoom.setAttribute('aria-pressed','false')
      detail.replaceChildren()
      stage.classList.remove("open-grid")
      viewer.style.removeProperty('width')
    })
    all('a[data-preview]').forEach(a=>a.addEventListener('click',async e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
      e.preventDefault()
      const data=a.dataset
      $('#viewer-title').textContent=data.title
      image.alt=data.alt||$('img',a)?.alt||data.title
      zoom.hidden=true
      zoom.title=prompt
      viewer.classList.toggle('example-popup',Boolean(data.detail))
      if(data.detail){
        detail.textContent=data.detail
        const next=document.createElement('a')
        next.className='more'
        next.textContent=t('Open the guide →','查看操作步骤 →')
        next.href=data.url
        detail.append(next)
      }
      if (data.play) {
        const play=document.createElement('a')
        play.className='more play-now'
        play.href=data.play
        play.target='_blank'
        play.rel='noopener'
        play.textContent=t(data.play.includes('/sky-post/')?'Play in browser ↗':'Play in Chinese ↗','打开试玩 ↗')
        detail.append(play)
      }
      if ('sample' in data) {
        const save=document.createElement('a')
        save.className='more save-sample'
        save.textContent=t('Save a copy ↓','保存副本 ↓')
        save.href=a.href
        save.download=data.title+'.webp'
        detail.append(save)
      }
      viewer.showModal()
      if ('film' in data) {
        image.hidden=true
        const movie = document.createElement('video')
        movie.controls = movie.playsInline = true
        movie.preload = 'none'
        movie.poster = $('img',a)?.src || $('.room-image img')?.src || ''
        movie.src = a.href
        movie.setAttribute('aria-label',data.title)
        stage.append(movie)
      } else if (data.proof && $('img[hidden]',a)) {
        // Rebuild the enlarged proof with exactly the planes the visitor chose.
        const planes = [...a.querySelectorAll('img:not([hidden])')]
        const large = document.createElement('canvas')
        large.width=720
        large.height=960
        const pen=large.getContext('2d')
        const key=Symbol()
        image.previewKey=key
        stage.classList.add('open-grid')
        await Promise.all(planes.map(layer=>layer.decode().catch(()=>{})))
        if (!viewer.open || image.previewKey!==key) return
        for(const layer of planes) if(layer.naturalWidth) pen.drawImage(layer,0,0,720,960)
        image.src=large.toDataURL('image/png')
      } else image.src=a.href
      viewer.scrollTop=stage.scrollLeft=stage.scrollTop=0
    }))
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
